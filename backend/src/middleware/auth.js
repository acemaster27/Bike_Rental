import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';

/**
 * Middleware: Authenticate staff (Employee/Owner) via JWT.
 * Attaches the full staff record to req.staff.
 */
export const staffAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.token || req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AppError('Authentication required. Please log in.', 401);
    }

    const decoded = jwt.verify(token, config.jwtSecret);

    const staff = await prisma.staff.findUnique({
      where: { id: decoded.id },
    });

    if (!staff || !staff.isActive) {
      throw new AppError('Account not found or deactivated.', 401);
    }

    req.staff = staff;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Invalid or expired token. Please log in again.', 401));
    }
    next(new AppError('Authentication failed.', 401));
  }
};

/**
 * Middleware: Authenticate customer via JWT (issued after OTP verification).
 * Attaches the full customer record to req.customer.
 */
export const customerAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.customerToken || req.headers.authorization?.split(' ')[1];

    if (!token) {
      throw new AppError('Please verify your phone number to continue.', 401);
    }

    const decoded = jwt.verify(token, config.customerTokenSecret);

    const customer = await prisma.customer.findUnique({
      where: { id: decoded.id },
    });

    if (!customer) {
      throw new AppError('Customer account not found.', 401);
    }

    req.customer = customer;
    next();
  } catch (error) {
    if (error instanceof AppError) return next(error);
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new AppError('Session expired. Please verify your phone again.', 401));
    }
    next(new AppError('Authentication failed.', 401));
  }
};
