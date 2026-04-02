import { Router } from 'express';
import { staffAuth } from '../middleware/auth.js';
import { roleGuard } from '../middleware/roleGuard.js';
import { validate } from '../middleware/validate.js';
import { offlineBookingSchema, processReturnSchema, cancelBookingSchema } from '../validators/booking.js';
import {
  createOfflineBookingController,
  getAllBookingsController,
  getBookingController,
  markPickupController,
  processReturnController,
  cancelBookingController,
} from '../controllers/booking.js';
import {
  getAllBikesController,
  markBikeRepairController,
  markBikeAvailableController,
} from '../controllers/bike.js';
import { getBillController } from '../controllers/billing.js';

const router = Router();

// All employee routes require staff auth (EMPLOYEE or OWNER)
router.use(staffAuth, roleGuard('EMPLOYEE', 'OWNER'));

// ─── Bookings ───────────────────────────────────────────────────────
router.get('/bookings', getAllBookingsController);
router.get('/bookings/:id', getBookingController);
router.post('/bookings/offline', validate(offlineBookingSchema), createOfflineBookingController);
router.patch('/bookings/:id/pickup', markPickupController);
router.patch('/bookings/:id/return', validate(processReturnSchema), processReturnController);
router.patch('/bookings/:id/cancel', validate(cancelBookingSchema), cancelBookingController);

// ─── Bills ──────────────────────────────────────────────────────────
router.get('/bookings/:id/bill', getBillController);

// ─── Bikes ──────────────────────────────────────────────────────────
router.get('/bikes', getAllBikesController);
router.patch('/bikes/:id/repair', markBikeRepairController);
router.patch('/bikes/:id/available', markBikeAvailableController);

export default router;
