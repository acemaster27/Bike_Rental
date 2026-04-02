import { z } from 'zod';

/** Add a new bike */
export const createBikeSchema = z.object({
  name: z.string().min(1).max(100),
  model: z.string().min(1).max(100),
  registrationNumber: z.string().min(1).max(20),
  imageUrl: z.string().url().optional(),
  price8hrs: z.number().int().min(0),
  priceDay: z.number().int().min(0),
  priceWeek: z.number().int().min(0),
  priceMonth: z.number().int().min(0),
  cautionDeposit: z.number().int().min(0),
});

/** Update a bike */
export const updateBikeSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  model: z.string().min(1).max(100).optional(),
  registrationNumber: z.string().min(1).max(20).optional(),
  imageUrl: z.string().url().optional().nullable(),
  price8hrs: z.number().int().min(0).optional(),
  priceDay: z.number().int().min(0).optional(),
  priceWeek: z.number().int().min(0).optional(),
  priceMonth: z.number().int().min(0).optional(),
  cautionDeposit: z.number().int().min(0).optional(),
});
