import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/index.js';
import { sendOtp, verifyOtp } from '../services/otp.js';
import { initiatePasswordReset, resetPassword } from '../services/passwordReset.js';
import { catchAsync, AppError } from '../utils/errors.js';

/**
 * POST /api/auth/send-otp
 * Customer sends name + phone → receives OTP via SMS.
 */
export const sendOtpController = catchAsync(async (req, res) => {
  const result = await sendOtp(req.body);
  res.status(200).json({ success: true, ...result });
});

/**
 * POST /api/auth/verify-otp
 * Customer verifies OTP → receives JWT token.
 */
export const verifyOtpController = catchAsync(async (req, res) => {
  const result = await verifyOtp(req.body);

  res.cookie('customerToken', result.token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  res.status(200).json({ success: true, ...result });
});

/**
 * POST /api/auth/staff/login
 * Staff logs in with email + password → receives JWT token.
 */
export const staffLoginController = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  const staff = await prisma.staff.findUnique({ where: { email } });

  if (!staff || !staff.isActive) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, staff.passwordHash);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = jwt.sign(
    { id: staff.id, role: staff.role, type: 'staff' },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  res.cookie('token', token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  res.status(200).json({
    success: true,
    staff: {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
    },
    token,
  });
});

/**
 * POST /api/auth/staff/forgot-password
 * Sends a password reset email to the staff member.
 */
export const forgotPasswordController = catchAsync(async (req, res) => {
  const result = await initiatePasswordReset(req.body.email);
  res.status(200).json({ success: true, ...result });
});

/**
 * POST /api/auth/staff/reset-password
 * Validates the reset token and updates the password.
 */
export const resetPasswordController = catchAsync(async (req, res) => {
  const result = await resetPassword(req.body);
  res.status(200).json({ success: true, ...result });
});

/**
 * GET /api/auth/me
 * Returns the current authenticated user (staff or customer).
 */
export const getMeController = catchAsync(async (req, res) => {
  if (req.staff) {
    return res.status(200).json({
      success: true,
      type: 'staff',
      user: {
        id: req.staff.id,
        name: req.staff.name,
        email: req.staff.email,
        role: req.staff.role,
      },
    });
  }

  if (req.customer) {
    return res.status(200).json({
      success: true,
      type: 'customer',
      user: {
        id: req.customer.id,
        name: req.customer.name,
        phone: req.customer.phone,
      },
    });
  }

  throw new AppError('Not authenticated.', 401);
});

/**
 * POST /api/auth/logout
 * Clears auth cookies.
 */
export const logoutController = catchAsync(async (req, res) => {
  res.clearCookie('token');
  res.clearCookie('customerToken');
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});
