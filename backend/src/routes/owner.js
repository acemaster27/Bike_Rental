import { Router } from 'express';
import { staffAuth } from '../middleware/auth.js';
import { roleGuard } from '../middleware/roleGuard.js';
import { validate } from '../middleware/validate.js';
import { createBikeSchema, updateBikeSchema } from '../validators/bike.js';
import { createStaffSchema, updateConfigSchema } from '../validators/staff.js';
import {
  createBikeController,
  updateBikeController,
  deleteBikeController,
  getAllBikesController,
} from '../controllers/bike.js';
import {
  createStaffController,
  getStaffController,
  deleteStaffController,
} from '../controllers/staff.js';
import {
  updateConfigController,
  getConfigController,
} from '../controllers/billing.js';
import {
  getDashboardController,
  getDailyAnalyticsController,
  getMonthlyAnalyticsController,
} from '../controllers/analytics.js';

const router = Router();

// All owner routes require OWNER role
router.use(staffAuth, roleGuard('OWNER'));

// ─── Dashboard & Analytics ──────────────────────────────────────────
router.get('/dashboard', getDashboardController);
router.get('/analytics/daily', getDailyAnalyticsController);
router.get('/analytics/monthly', getMonthlyAnalyticsController);

// ─── Employee Management ────────────────────────────────────────────
router.post('/staff', validate(createStaffSchema), createStaffController);
router.get('/staff', getStaffController);
router.delete('/staff/:id', deleteStaffController);

// ─── Bike Management ────────────────────────────────────────────────
router.post('/bikes', validate(createBikeSchema), createBikeController);
router.get('/bikes', getAllBikesController);
router.put('/bikes/:id', validate(updateBikeSchema), updateBikeController);
router.delete('/bikes/:id', deleteBikeController);

// ─── Platform Config ────────────────────────────────────────────────
router.get('/config', getConfigController);
router.put('/config', validate(updateConfigSchema), updateConfigController);

export default router;
