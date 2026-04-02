import bcrypt from 'bcrypt';
import { prisma } from '../lib/prisma.js';
import { catchAsync, AppError } from '../utils/errors.js';

/**
 * POST /api/owner/staff — Add a new employee.
 */
export const createStaffController = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;

  // Check if email already exists
  const existing = await prisma.staff.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const staff = await prisma.staff.create({
    data: {
      name,
      email,
      passwordHash,
      role: 'EMPLOYEE', // Owner can only add employees, not other owners
    },
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'EMPLOYEE_ADDED',
      entityType: 'STAFF',
      entityId: staff.id,
      details: { name: staff.name, email: staff.email },
    },
  });

  res.status(201).json({
    success: true,
    staff: {
      id: staff.id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      isActive: staff.isActive,
    },
  });
});

/**
 * GET /api/owner/staff — List all employees.
 */
export const getStaffController = catchAsync(async (req, res) => {
  const staff = await prisma.staff.findMany({
    where: { role: 'EMPLOYEE' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  res.status(200).json({ success: true, staff });
});

/**
 * DELETE /api/owner/staff/:id — Deactivate an employee (soft delete).
 */
export const deleteStaffController = catchAsync(async (req, res) => {
  const staff = await prisma.staff.findUnique({ where: { id: req.params.id } });

  if (!staff) throw new AppError('Employee not found.', 404);
  if (staff.role === 'OWNER') throw new AppError('Cannot remove an owner.', 403);

  await prisma.staff.update({
    where: { id: req.params.id },
    data: { isActive: false },
  });

  await prisma.auditLog.create({
    data: {
      staffId: req.staff.id,
      action: 'EMPLOYEE_REMOVED',
      entityType: 'STAFF',
      entityId: req.params.id,
      details: { name: staff.name, email: staff.email },
    },
  });

  res.status(200).json({ success: true, message: 'Employee deactivated.' });
});
