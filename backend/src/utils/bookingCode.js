import { prisma } from '../lib/prisma.js';

/**
 * Generate a human-readable booking code: SR-YYYYMMDD-NNN
 * NNN is a daily sequence number, padded to 3 digits.
 */
export async function generateBookingCode() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

  // Count today's bookings to determine the sequence number
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const todayCount = await prisma.booking.count({
    where: {
      createdAt: {
        gte: startOfDay,
        lt: endOfDay,
      },
    },
  });

  const sequence = String(todayCount + 1).padStart(3, '0');
  return `SR-${dateStr}-${sequence}`;
}
