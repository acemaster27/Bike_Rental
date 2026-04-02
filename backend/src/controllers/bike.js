import { prisma } from '../lib/prisma.js';
import { catchAsync, AppError } from '../utils/errors.js';

/**
 * GET /api/bikes/available — List available bikes for a date range.
 */
export const getAvailableBikesController = catchAsync(async (req, res) => {
  const { startTime, endTime, durationType } = req.query;

  if (!startTime) {
    throw new AppError('startTime query parameter is required.', 400);
  }

  const start = new Date(startTime);
  let end;

  if (endTime) {
    end = new Date(endTime);
  } else if (durationType) {
    const { calculateEndTime } = await import('../utils/dateHelpers.js');
    end = calculateEndTime(start, durationType);
  } else {
    throw new AppError('Either endTime or durationType is required.', 400);
  }

  const { getAvailableBikes } = await import('../services/availability.js');
  const bikes = await getAvailableBikes(start, end);

  res.status(200).json({ success: true, bikes, count: bikes.length });
});

/**
 * GET /api/employee/bikes — All bikes with statuses (employee view).
 */
export const getAllBikesController = catchAsync(async (req, res) => {
  const bikes = await prisma.bike.findMany({
    where: {
      status: { not: 'DECOMMISSIONED' },
    },
    include: {
      bookings: {
        where: {
          status: { in: ['CONFIRMED', 'ACTIVE'] },
        },
        take: 1,
        orderBy: { startTime: 'desc' },
        include: { customer: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.status(200).json({ success: true, bikes });
});

/**
 * POST /api/owner/bikes — Add a new bike.
 */
export const createBikeController = catchAsync(async (req, res) => {
  const bike = await prisma.bike.create({
    data: req.body,
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'BIKE_ADDED',
      entityType: 'BIKE',
      entityId: bike.id,
      details: { name: bike.name, registrationNumber: bike.registrationNumber },
    },
  });

  res.status(201).json({ success: true, bike });
});

/**
 * PUT /api/owner/bikes/:id — Update bike details and pricing.
 */
export const updateBikeController = catchAsync(async (req, res) => {
  const existing = await prisma.bike.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Bike not found.', 404);

  const bike = await prisma.bike.update({
    where: { id: req.params.id },
    data: req.body,
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'BIKE_UPDATED',
      entityType: 'BIKE',
      entityId: bike.id,
      details: { before: existing, after: bike },
    },
  });

  res.status(200).json({ success: true, bike });
});

/**
 * DELETE /api/owner/bikes/:id — Decommission a bike (soft delete).
 */
export const deleteBikeController = catchAsync(async (req, res) => {
  const bike = await prisma.bike.findUnique({ where: { id: req.params.id } });
  if (!bike) throw new AppError('Bike not found.', 404);

  // Check for active bookings
  const activeBookings = await prisma.booking.count({
    where: {
      bikeId: req.params.id,
      status: { in: ['CONFIRMED', 'ACTIVE'] },
    },
  });

  if (activeBookings > 0) {
    throw new AppError('Cannot decommission a bike with active bookings.', 400);
  }

  await prisma.bike.update({
    where: { id: req.params.id },
    data: { status: 'DECOMMISSIONED' },
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'BIKE_DECOMMISSIONED',
      entityType: 'BIKE',
      entityId: req.params.id,
    },
  });

  res.status(200).json({ success: true, message: 'Bike decommissioned.' });
});

/**
 * PATCH /api/employee/bikes/:id/repair — Mark bike as under repair.
 */
export const markBikeRepairController = catchAsync(async (req, res) => {
  const bike = await prisma.bike.update({
    where: { id: req.params.id },
    data: { status: 'REPAIR' },
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'BIKE_MARKED_REPAIR',
      entityType: 'BIKE',
      entityId: bike.id,
    },
  });

  res.status(200).json({ success: true, bike });
});

/**
 * PATCH /api/employee/bikes/:id/available — Mark bike as available.
 */
export const markBikeAvailableController = catchAsync(async (req, res) => {
  const bike = await prisma.bike.update({
    where: { id: req.params.id },
    data: { status: 'AVAILABLE' },
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'BIKE_MARKED_AVAILABLE',
      entityType: 'BIKE',
      entityId: bike.id,
    },
  });

  res.status(200).json({ success: true, bike });
});
