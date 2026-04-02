import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import { emailService } from '../lib/email.js';
import { config } from '../config/index.js';
import { AppError } from '../utils/errors.js';

/**
 * Password Reset Service
 * 
 * Handles staff forgot/reset password flow:
 * 1. Generate a secure token → hash it → store in DB → send link via email
 * 2. Validate token → update password → invalidate token
 */

/**
 * Initiate a password reset for a staff member.
 * Generates a random token, stores its hash, and emails a reset link.
 */
export async function initiatePasswordReset(email) {
  // Find the staff member — don't reveal if email doesn't exist
  const staff = await prisma.staff.findUnique({ where: { email } });

  if (!staff || !staff.isActive) {
    // Return a generic message to prevent email enumeration
    return { message: 'If an account exists with that email, a reset link has been sent.' };
  }

  // Invalidate any previous unused tokens for this staff
  await prisma.passwordResetToken.updateMany({
    where: { staffId: staff.id, isUsed: false },
    data: { isUsed: true },
  });

  // Generate a secure random token (URL-safe)
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = await bcrypt.hash(rawToken, 10);

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + config.resetTokenExpiryMinutes);

  await prisma.passwordResetToken.create({
    data: {
      staffId: staff.id,
      tokenHash,
      expiresAt,
    },
  });

  // Build the reset link
  const resetLink = `${config.frontendUrl}/staff/reset-password?token=${rawToken}`;

  // Send the email
  await emailService.send({
    to: staff.email,
    subject: 'Snap Rides — Password Reset',
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hi ${staff.name},</p>
        <p>We received a request to reset your password. Click the button below to set a new password:</p>
        <a href="${resetLink}" 
           style="display: inline-block; padding: 12px 24px; background: #6366f1; color: #fff; text-decoration: none; border-radius: 8px; margin: 16px 0;">
          Reset Password
        </a>
        <p style="color: #666; font-size: 14px;">
          This link expires in ${config.resetTokenExpiryMinutes} minutes. 
          If you didn't request this, ignore this email.
        </p>
      </div>
    `,
  });

  return { message: 'If an account exists with that email, a reset link has been sent.' };
}

/**
 * Complete the password reset using the token.
 * Validates the token, updates the password, and invalidates the token.
 */
export async function resetPassword({ token, password }) {
  // Find all unused, non-expired tokens
  const resetTokens = await prisma.passwordResetToken.findMany({
    where: {
      isUsed: false,
      expiresAt: { gt: new Date() },
    },
    include: { staff: true },
  });

  // Check each token against the provided raw token
  let matchedToken = null;
  for (const rt of resetTokens) {
    const isMatch = await bcrypt.compare(token, rt.tokenHash);
    if (isMatch) {
      matchedToken = rt;
      break;
    }
  }

  if (!matchedToken) {
    throw new AppError('Invalid or expired reset token. Please request a new one.', 400);
  }

  // Hash the new password
  const passwordHash = await bcrypt.hash(password, 12);

  // Update password and invalidate the token in a transaction
  await prisma.$transaction([
    prisma.staff.update({
      where: { id: matchedToken.staffId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: matchedToken.id },
      data: { isUsed: true },
    }),
  ]);

  return { message: 'Password has been reset successfully.' };
}
