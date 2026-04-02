import { z } from 'zod';

/** Create a new booking */
export const createBookingSchema = z.object({
  bikeId: z.string().uuid('Invalid bike ID'),
  durationType: z.enum(['EIGHT_HOURS', 'DAY', 'WEEK', 'MONTH']),
  startTime: z.string().datetime({ message: 'Start time must be a valid ISO datetime' }),
  helmetsRequested: z.number().int().min(0).max(2).default(0),
});

/** Employee creates offline booking — includes customer info */
export const offlineBookingSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerPhone: z
    .string()
    .min(10)
    .max(15)
    .regex(/^\+?[0-9]+$/),
  bikeId: z.string().uuid('Invalid bike ID'),
  durationType: z.enum(['EIGHT_HOURS', 'DAY', 'WEEK', 'MONTH']),
  startTime: z.string().datetime({ message: 'Start time must be a valid ISO datetime' }),
  helmetsRequested: z.number().int().min(0).max(2).default(0),
  paymentMethod: z.enum(['CASH', 'UPI']),
});

/** Employee processes a return */
export const processReturnSchema = z.object({
  damageDeduction: z.number().int().min(0).default(0),
  damageNotes: z.string().max(500).optional(),
  refundApproved: z.boolean(),
});

/** Cancel a booking */
export const cancelBookingSchema = z.object({
  reason: z.string().min(1).max(500),
});
