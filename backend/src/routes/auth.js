import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import {
  sendOtpSchema,
  verifyOtpSchema,
  staffLoginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/auth.js';
import {
  sendOtpController,
  verifyOtpController,
  staffLoginController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
} from '../controllers/auth.js';

const router = Router();

// ─── Customer OTP Auth ──────────────────────────────────────────────
router.post('/send-otp', validate(sendOtpSchema), sendOtpController);
router.post('/verify-otp', validate(verifyOtpSchema), verifyOtpController);

// ─── Staff Auth ─────────────────────────────────────────────────────
router.post('/staff/login', validate(staffLoginSchema), staffLoginController);
router.post('/staff/forgot-password', validate(forgotPasswordSchema), forgotPasswordController);
router.post('/staff/reset-password', validate(resetPasswordSchema), resetPasswordController);

// ─── Shared ─────────────────────────────────────────────────────────
router.post('/logout', logoutController);

export default router;
