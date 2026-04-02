import { z } from 'zod';

/** Add a new employee */
export const createStaffSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase, one lowercase, and one digit'
    ),
});

/** Update platform config */
export const updateConfigSchema = z.object({
  helmetPrice: z.number().int().min(0).optional(),
  lateFeePerHour: z.number().int().min(0).optional(),
  maxLateFeeCap: z.number().int().min(0).optional(),
});
