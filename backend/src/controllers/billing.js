import { prisma } from '../lib/prisma.js';
import { catchAsync } from '../utils/errors.js';

/**
 * GET /api/employee/bookings/:id/bill — Get bill for a booking.
 */
export const getBillController = catchAsync(async (req, res) => {
  const bill = await prisma.bill.findUnique({
    where: { bookingId: req.params.id },
    include: {
      booking: {
        include: { bike: true, customer: true },
      },
      payments: true,
    },
  });

  res.status(200).json({ success: true, bill });
});

/**
 * PUT /api/owner/config — Update platform config (helmet price, late fees).
 */
export const updateConfigController = catchAsync(async (req, res) => {
  // Get existing config or create new one
  const existing = await prisma.platformConfig.findFirst();

  let configRecord;
  if (existing) {
    configRecord = await prisma.platformConfig.update({
      where: { id: existing.id },
      data: {
        ...req.body,
        updatedById: req.staff.id,
      },
    });
  } else {
    configRecord = await prisma.platformConfig.create({
      data: {
        ...req.body,
        updatedById: req.staff.id,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'PLATFORM_CONFIG_UPDATED',
      entityType: 'PLATFORM_CONFIG',
      entityId: configRecord.id,
      details: req.body,
    },
  });

  res.status(200).json({ success: true, config: configRecord });
});

/**
 * GET /api/owner/config — Get current platform config.
 */
export const getConfigController = catchAsync(async (req, res) => {
  const config = await prisma.platformConfig.findFirst({
    orderBy: { updatedAt: 'desc' },
  });

  res.status(200).json({
    success: true,
    config: config || { helmetPrice: 0, lateFeePerHour: 50, maxLateFeeCap: 1000 },
  });
});
