import { Router } from 'express';
import { customerAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingSchema } from '../validators/booking.js';
import { getAvailableBikesController } from '../controllers/bike.js';
import {
  createBookingController,
  getMyBookingsController,
  getBookingController,
} from '../controllers/booking.js';

const router = Router();

// ─── Public (available bikes can be browsed without auth) ───────────
router.get('/bikes/available', getAvailableBikesController);

// ─── Customer Auth Required ─────────────────────────────────────────
router.post('/bookings', customerAuth, validate(createBookingSchema), createBookingController);
router.get('/bookings/mine', customerAuth, getMyBookingsController);
router.get('/bookings/:id', customerAuth, getBookingController);

export default router;
