import { prisma } from '../lib/prisma.js';

/**
 * Availability Service
 * 
 * Core "register" logic — checks if a bike has any overlapping
 * active bookings in the requested time range.
 */

/**
 * Check if a specific bike is available for the given time range.
 * Returns true if no overlapping active bookings exist.
 */
export async function isBikeAvailable(bikeId, startTime, endTime) {
  const overlapping = await prisma.booking.count({
    where: {
      bikeId,
      status: {
        notIn: ['CANCELLED', 'COMPLETED'],
      },
      startTime: { lt: endTime },
      expectedEndTime: { gt: startTime },
    },
  });

  return overlapping === 0;
}

/**
 * Get all available bikes for a given time range.
 * Excludes bikes that are decommissioned or under repair,
 * AND bikes that have overlapping active bookings.
 */
export async function getAvailableBikes(startTime, endTime) {
  // Find bike IDs that have conflicting bookings
  const conflictingBikeIds = await prisma.booking.findMany({
    where: {
      status: {
        notIn: ['CANCELLED', 'COMPLETED'],
      },
      startTime: { lt: endTime },
      expectedEndTime: { gt: startTime },
    },
    select: { bikeId: true },
    distinct: ['bikeId'],
  });

  const unavailableBikeIds = conflictingBikeIds.map((b) => b.bikeId);

  // Get all bikes that are not decommissioned/repair AND not in the conflict list
  const availableBikes = await prisma.bike.findMany({
    where: {
      status: { in: ['AVAILABLE', 'OUT'] }, // OUT bikes might be available for future dates
      id: { notIn: unavailableBikeIds },
    },
    orderBy: { name: 'asc' },
  });

  return availableBikes;
}
