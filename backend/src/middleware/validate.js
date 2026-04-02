import { AppError } from '../utils/errors.js';

/**
 * Middleware factory: Validate request body against a Zod schema.
 * 
 * Usage:
 *   import { sendOtpSchema } from '../validators/auth.js';
 *   router.post('/send-otp', validate(sendOtpSchema), controller);
 */
export const validate = (schema) => {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));

      return next(
        new AppError('Validation failed.', 400, errors)
      );
    }

    // Replace req.body with parsed (and coerced) data
    req.body = result.data;
    next();
  };
};
