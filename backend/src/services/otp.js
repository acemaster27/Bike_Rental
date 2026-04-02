import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { smsService } from '../lib/sms.js';
import { config } from '../config/index.js';
import { AppError } from '../utils/errors.js';

/**
 * OTP Service
 * 
 * Handles the full customer OTP lifecycle:
 * 1. Generate OTP → hash it → store in DB → send via SMS
 * 2. Verify OTP → check hash + expiry + attempts → issue customer JWT
 */

/**
 * Send OTP to a customer's phone number.
 * Creates or updates the customer record, then generates a 6-digit OTP.
 */
export async function sendOtp({ name, phone }) {
  // Create or update the customer record
  const customer = await prisma.customer.upsert({
    where: { phone },
    update: { name },
    create: { name, phone },
  });

  // Generate a 6-digit numeric OTP
  const otp = crypto.randomInt(100000, 999999).toString();

  // Hash the OTP before storing (don't store plaintext)
  const otpHash = await bcrypt.hash(otp, 10);

  // Invalidate any previous unused OTPs for this phone
  await prisma.otpSession.updateMany({
    where: { phone, isUsed: false },
    data: { isUsed: true },
  });

  // Store the new OTP session
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + config.otpExpiryMinutes);

  await prisma.otpSession.create({
    data: {
      phone,
      otpHash,
      expiresAt,
    },
  });

  // Send the OTP via SMS
  await smsService.send(
    phone,
    `Your Snap Rides verification code is: ${otp}. Valid for ${config.otpExpiryMinutes} minutes.`
  );

  return { customerId: customer.id, message: 'OTP sent successfully' };
}

/**
 * Verify the OTP and issue a customer JWT on success.
 */
export async function verifyOtp({ phone, otp }) {
  // Find the latest unused OTP for this phone
  const otpSession = await prisma.otpSession.findFirst({
    where: {
      phone,
      isUsed: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpSession) {
    throw new AppError('OTP expired or not found. Please request a new one.', 400);
  }

  // Check max attempts
  if (otpSession.attempts >= config.otpMaxAttempts) {
    await prisma.otpSession.update({
      where: { id: otpSession.id },
      data: { isUsed: true },
    });
    throw new AppError('Too many failed attempts. Please request a new OTP.', 429);
  }

  // Verify the OTP hash
  const isValid = await bcrypt.compare(otp, otpSession.otpHash);

  if (!isValid) {
    // Increment attempt counter
    await prisma.otpSession.update({
      where: { id: otpSession.id },
      data: { attempts: otpSession.attempts + 1 },
    });
    throw new AppError(
      `Invalid OTP. ${config.otpMaxAttempts - otpSession.attempts - 1} attempts remaining.`,
      400
    );
  }

  // Mark OTP as used
  await prisma.otpSession.update({
    where: { id: otpSession.id },
    data: { isUsed: true },
  });

  // Mark customer as verified
  const customer = await prisma.customer.update({
    where: { phone },
    data: { isVerified: true },
  });

  // Issue a customer JWT
  const token = jwt.sign(
    { id: customer.id, phone: customer.phone, type: 'customer' },
    config.customerTokenSecret,
    { expiresIn: config.customerTokenExpiresIn }
  );

  return {
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
    },
    token,
  };
}
