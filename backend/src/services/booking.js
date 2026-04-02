import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { isBikeAvailable } from './availability.js';
import { calculateEndTime, getRentalPrice } from '../utils/dateHelpers.js';
import { generateBookingCode } from '../utils/bookingCode.js';
import { createBill } from './billing.js';

/**
 * Booking Service
 * 
 * Handles all booking operations — creation, status transitions,
 * offline bookings, and cancellations.
 */

/**
 * Create an online booking for a customer.
 * Returns the booking + bill. Payment is handled separately via Stripe.
 */
export async function createOnlineBooking({ customerId, bikeId, durationType, startTime, helmetsRequested }) {
  const start = new Date(startTime);
  const end = calculateEndTime(start, durationType);

  // Validate start time is not in the past
  if (start < new Date()) {
    throw new AppError('Booking start time cannot be in the past.', 400);
  }

  // Check bike exists and is not decommissioned
  const bike = await prisma.bike.findUnique({ where: { id: bikeId } });
  if (!bike) throw new AppError('Bike not found.', 404);
  if (bike.status === 'DECOMMISSIONED') throw new AppError('This bike is no longer available.', 400);
  if (bike.status === 'REPAIR') throw new AppError('This bike is currently under repair.', 400);

  // Check availability using the register logic
  const available = await isBikeAvailable(bikeId, start, end);
  if (!available) {
    throw new AppError('This bike is not available for the selected dates.', 409);
  }

  // Generate booking code
  const bookingCode = await generateBookingCode();

  // Create booking + bill in a transaction
  const booking = await prisma.$transaction(async (tx) => {
    const newBooking = await tx.booking.create({
      data: {
        bookingCode,
        customerId,
        bikeId,
        durationType,
        startTime: start,
        expectedEndTime: end,
        status: 'PENDING_PAYMENT',
        source: 'ONLINE',
        helmetsRequested,
      },
      include: { bike: true, customer: true },
    });

    // Auto-generate the bill
    await createBill(tx, newBooking);

    return newBooking;
  });

  return await prisma.booking.findUnique({
    where: { id: booking.id },
    include: { bike: true, customer: true, bill: true },
  });
}

/**
 * Create an offline booking (walk-in customer, booked by employee).
 * The booking is immediately CONFIRMED since payment is collected on-site.
 */
export async function createOfflineBooking({
  staffId, customerName, customerPhone, bikeId, durationType, startTime, helmetsRequested, paymentMethod,
}) {
  const start = new Date(startTime);
  const end = calculateEndTime(start, durationType);

  // Find or create the customer
  const customer = await prisma.customer.upsert({
    where: { phone: customerPhone },
    update: { name: customerName },
    create: { name: customerName, phone: customerPhone, isVerified: true },
  });

  // Check bike availability
  const bike = await prisma.bike.findUnique({ where: { id: bikeId } });
  if (!bike) throw new AppError('Bike not found.', 404);
  if (bike.status === 'DECOMMISSIONED') throw new AppError('Bike is no longer available.', 400);
  if (bike.status === 'REPAIR') throw new AppError('Bike is under repair.', 400);

  const available = await isBikeAvailable(bikeId, start, end);
  if (!available) {
    throw new AppError('Bike is not available for the selected dates.', 409);
  }

  const bookingCode = await generateBookingCode();

  const booking = await prisma.$transaction(async (tx) => {
    const newBooking = await tx.booking.create({
      data: {
        bookingCode,
        customerId: customer.id,
        bikeId,
        durationType,
        startTime: start,
        expectedEndTime: end,
        status: 'CONFIRMED',
        source: 'OFFLINE',
        helmetsRequested,
        bookedById: staffId,
      },
      include: { bike: true, customer: true },
    });

    // Create bill
    const bill = await createBill(tx, newBooking);

    // Create payment record for offline payment
    await tx.payment.create({
      data: {
        billId: bill.id,
        customerId: customer.id,
        type: 'BOOKING_PAYMENT',
        amount: bill.subtotal,
        status: 'COMPLETED',
        method: paymentMethod,
      },
    });

    return newBooking;
  });

  // Log the action
  await prisma.auditLog.create({
    data: {
      staffId,
      action: 'OFFLINE_BOOKING_CREATED',
      entityType: 'BOOKING',
      entityId: booking.id,
      details: { bookingCode, bikeId, customerPhone },
    },
  });

  return await prisma.booking.findUnique({
    where: { id: booking.id },
    include: { bike: true, customer: true, bill: { include: { payments: true } } },
  });
}

/**
 * Mark a booking as ACTIVE (bike picked up by customer).
 * Transitions: CONFIRMED → ACTIVE. Also updates bike status to OUT.
 */
export async function markPickup(bookingId, staffId) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { bike: true },
  });

  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.status !== 'CONFIRMED') {
    throw new AppError(`Cannot mark pickup. Booking is ${booking.status}.`, 400);
  }

  const updated = await prisma.$transaction([
    prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'ACTIVE' },
    }),
    prisma.bike.update({
      where: { id: booking.bikeId },
      data: { status: 'OUT' },
    }),
    prisma.auditLog.create({
      data: {
        staffId,
        action: 'BOOKING_PICKUP',
        entityType: 'BOOKING',
        entityId: bookingId,
        details: { previousStatus: 'CONFIRMED', newStatus: 'ACTIVE' },
      },
    }),
  ]);

  return updated[0];
}

/**
 * Cancel a booking and process full refund.
 * Transitions: PENDING_PAYMENT | CONFIRMED → CANCELLED.
 */
export async function cancelBooking(bookingId, staffId, reason) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { bill: { include: { payments: true } } },
  });

  if (!booking) throw new AppError('Booking not found.', 404);
  if (!['PENDING_PAYMENT', 'CONFIRMED'].includes(booking.status)) {
    throw new AppError(`Cannot cancel. Booking is ${booking.status}.`, 400);
  }

  await prisma.$transaction(async (tx) => {
    // Cancel the booking
    await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });

    // If there was a payment, create a refund record
    if (booking.bill) {
      const completedPayments = booking.bill.payments.filter(p => p.status === 'COMPLETED');
      const totalPaid = completedPayments.reduce((sum, p) => sum + p.amount, 0);

      if (totalPaid > 0) {
        // Full refund per policy
        await tx.payment.create({
          data: {
            billId: booking.bill.id,
            customerId: booking.customerId,
            type: 'REFUND',
            amount: totalPaid,
            status: 'COMPLETED',
            method: completedPayments[0].method, // Refund via same method
          },
        });

        await tx.bill.update({
          where: { id: booking.bill.id },
          data: { refundAmount: totalPaid, refundApproved: true },
        });
      }
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        staffId,
        action: 'BOOKING_CANCELLED',
        entityType: 'BOOKING',
        entityId: bookingId,
        details: { reason, previousStatus: booking.status },
      },
    });
  });

  return { message: 'Booking cancelled. Full refund will be processed.' };
}

/**
 * Get bookings for a customer.
 */
export async function getCustomerBookings(customerId) {
  return await prisma.booking.findMany({
    where: { customerId },
    include: {
      bike: true,
      bill: {
        include: { payments: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

/**
 * Get a single booking by ID with full details.
 */
export async function getBookingById(bookingId) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      bike: true,
      customer: true,
      bill: {
        include: { payments: true },
      },
      bookedBy: {
        select: { id: true, name: true, role: true },
      },
    },
  });

  if (!booking) throw new AppError('Booking not found.', 404);
  return booking;
}

/**
 * Get all bookings (for employee dashboard), with optional filters.
 */
export async function getAllBookings({ status, date, page = 1, limit = 20 }) {
  const where = {};

  if (status) where.status = status;
  if (date) {
    const start = new Date(date);
    const end = new Date(date);
    end.setDate(end.getDate() + 1);
    where.startTime = { gte: start, lt: end };
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        bike: true,
        customer: true,
        bill: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.booking.count({ where }),
  ]);

  return { bookings, total, page, limit, totalPages: Math.ceil(total / limit) };
}
