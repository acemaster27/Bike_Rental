import { prisma } from '../lib/prisma.js';
import { getRentalPrice, calculateLateHours } from '../utils/dateHelpers.js';
import { AppError } from '../utils/errors.js';

/**
 * Billing Service
 * 
 * Handles bill creation on booking and bill updates on return.
 */

/**
 * Get the current platform config (helmet price, late fees).
 * Returns the latest config or throws if none exists.
 */
async function getPlatformConfig(tx = prisma) {
  const config = await tx.platformConfig.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  if (!config) {
    // Return defaults if no config has been set yet
    return { helmetPrice: 0, lateFeePerHour: 50, maxLateFeeCap: 1000 };
  }

  return config;
}

/**
 * Create a bill when a booking is created.
 * Called within a transaction during booking creation.
 */
export async function createBill(tx, booking) {
  const bike = booking.bike || await tx.bike.findUnique({ where: { id: booking.bikeId } });
  const platformConfig = await getPlatformConfig(tx);

  const rentalAmount = getRentalPrice(bike, booking.durationType);
  const helmetCharges = booking.helmetsRequested * platformConfig.helmetPrice;
  const cautionDeposit = bike.cautionDeposit;
  const subtotal = rentalAmount + helmetCharges + cautionDeposit;

  const bill = await tx.bill.create({
    data: {
      bookingId: booking.id,
      rentalAmount,
      helmetCharges,
      cautionDeposit,
      subtotal,
    },
  });

  return bill;
}

/**
 * Process a return — calculate late fees, damage deductions, and refund.
 * Called by the employee when marking a booking as COMPLETED.
 */
export async function processReturn(bookingId, staffId, { damageDeduction = 0, damageNotes = null, refundApproved }) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { bill: true, bike: true },
  });

  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.status !== 'ACTIVE') {
    throw new AppError(`Cannot process return. Booking is ${booking.status}.`, 400);
  }
  if (!booking.bill) throw new AppError('Bill not found for this booking.', 500);

  const now = new Date();
  const platformConfig = await getPlatformConfig();

  // Calculate late fee
  const lateHours = calculateLateHours(booking.expectedEndTime, now);
  const lateFee = Math.min(
    lateHours * platformConfig.lateFeePerHour,
    platformConfig.maxLateFeeCap
  );

  // Validate damage deduction doesn't exceed caution deposit
  if (damageDeduction > booking.bill.cautionDeposit) {
    throw new AppError('Damage deduction cannot exceed the caution deposit.', 400);
  }

  // Calculate refund
  const refundAmount = refundApproved
    ? Math.max(0, booking.bill.cautionDeposit - lateFee - damageDeduction)
    : 0;

  // Determine if the customer owes additional charges
  const additionalCharge = Math.max(0, lateFee + damageDeduction - booking.bill.cautionDeposit);

  // Determine new bike status
  const newBikeStatus = damageDeduction > 0 ? 'REPAIR' : 'AVAILABLE';

  // Execute all updates in a transaction
  const result = await prisma.$transaction(async (tx) => {
    // Update the bill
    const updatedBill = await tx.bill.update({
      where: { id: booking.bill.id },
      data: {
        lateFee,
        damageDeduction,
        damageNotes,
        refundAmount,
        refundApproved,
        returnProcessedById: staffId,
      },
    });

    // Update booking status
    await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: 'COMPLETED',
        actualEndTime: now,
      },
    });

    // Update bike status
    await tx.bike.update({
      where: { id: booking.bikeId },
      data: { status: newBikeStatus },
    });

    // Create refund payment if applicable
    if (refundAmount > 0) {
      await tx.payment.create({
        data: {
          billId: booking.bill.id,
          customerId: booking.customerId,
          type: 'REFUND',
          amount: refundAmount,
          status: 'COMPLETED',
          method: 'STRIPE', // Would normally match original payment method
        },
      });
    }

    // Create additional charge payment if customer owes more
    if (additionalCharge > 0) {
      await tx.payment.create({
        data: {
          billId: booking.bill.id,
          customerId: booking.customerId,
          type: 'ADDITIONAL_CHARGE',
          amount: additionalCharge,
          status: 'PENDING',
          method: 'STRIPE',
        },
      });
    }

    // Audit log
    await tx.auditLog.create({
      data: {
        staffId,
        action: 'BOOKING_RETURN_PROCESSED',
        entityType: 'BOOKING',
        entityId: bookingId,
        details: {
          lateHours,
          lateFee,
          damageDeduction,
          damageNotes,
          refundAmount,
          additionalCharge,
          refundApproved,
          bikeStatus: newBikeStatus,
        },
      },
    });

    return updatedBill;
  });

  return {
    bill: result,
    lateHours,
    lateFee,
    damageDeduction,
    refundAmount,
    additionalCharge,
    bikeStatus: newBikeStatus,
  };
}

export { getPlatformConfig };
