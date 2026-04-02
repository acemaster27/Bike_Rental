import { AppError } from '../utils/errors.js';

/**
 * Middleware factory: Restrict access to specific staff roles.
 * Must be used AFTER staffAuth middleware.
 * 
 * Usage:
 *   router.get('/owner-only', staffAuth, roleGuard('OWNER'), handler);
 *   router.get('/any-staff', staffAuth, roleGuard('EMPLOYEE', 'OWNER'), handler);
 */
export const roleGuard = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.staff) {
      return next(new AppError('Authentication required.', 401));
    }

    if (!allowedRoles.includes(req.staff.role)) {
      return next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
          403
        )
      );
    }

    next();
  };
};
