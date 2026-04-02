import {
  createOnlineBooking,
  createOfflineBooking,
  markPickup,
  cancelBooking,
  getCustomerBookings,
  getBookingById,
  getAllBookings,
} from '../services/booking.js';
import { processReturn } from '../services/billing.js';
import { createCheckoutSession } from '../services/payment.js';
import { sendBookingConfirmation, scheduleReturnReminder } from '../services/notification.js';
import { catchAsync } from '../utils/errors.js';

/**
 * POST /api/bookings — Customer creates an online booking.
 */
export const createBookingController = catchAsync(async (req, res) => {
  const booking = await createOnlineBooking({
    customerId: req.customer.id,
    ...req.body,
  });

  // Create Stripe checkout session
  const checkout = await createCheckoutSession(booking.id);

  res.status(201).json({
    success: true,
    booking,
    checkoutUrl: checkout.url,
  });
});

/**
 * GET /api/bookings/mine — Customer's own bookings.
 */
export const getMyBookingsController = catchAsync(async (req, res) => {
  const bookings = await getCustomerBookings(req.customer.id);
  res.status(200).json({ success: true, bookings });
});

/**
 * GET /api/bookings/:id — Booking detail.
 */
export const getBookingController = catchAsync(async (req, res) => {
  const booking = await getBookingById(req.params.id);
  res.status(200).json({ success: true, booking });
});

/**
 * POST /api/employee/bookings/offline — Employee creates offline booking.
 */
export const createOfflineBookingController = catchAsync(async (req, res) => {
  const booking = await createOfflineBooking({
    staffId: req.staff.id,
    ...req.body,
  });

  // Send booking confirmation SMS
  await sendBookingConfirmation(booking);
  await scheduleReturnReminder(booking);

  res.status(201).json({ success: true, booking });
});

/**
 * GET /api/employee/bookings — All bookings with filters.
 */
export const getAllBookingsController = catchAsync(async (req, res) => {
  const { status, date, page, limit } = req.query;
  const result = await getAllBookings({
    status,
    date,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 20,
  });
  res.status(200).json({ success: true, ...result });
});

/**
 * PATCH /api/employee/bookings/:id/pickup — Mark bike as picked up.
 */
export const markPickupController = catchAsync(async (req, res) => {
  const booking = await markPickup(req.params.id, req.staff.id);
  res.status(200).json({ success: true, booking });
});

/**
 * PATCH /api/employee/bookings/:id/return — Process bike return.
 */
export const processReturnController = catchAsync(async (req, res) => {
  const result = await processReturn(req.params.id, req.staff.id, req.body);
  res.status(200).json({ success: true, ...result });
});

/**
 * PATCH /api/employee/bookings/:id/cancel — Cancel booking with full refund.
 */
export const cancelBookingController = catchAsync(async (req, res) => {
  const result = await cancelBooking(req.params.id, req.staff.id, req.body.reason);
  res.status(200).json({ success: true, ...result });
});
