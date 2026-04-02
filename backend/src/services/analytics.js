import { prisma } from '../lib/prisma.js';

/**
 * Analytics Service
 * 
 * Provides revenue and booking analytics for the owner dashboard.
 */

/**
 * Get dashboard summary — today's stats and totals.
 */
export async function getDashboardStats() {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const [
    totalBikes,
    activeBikes,
    todayBookings,
    activeBookings,
    totalRevenue,
    todayRevenue,
    totalCustomers,
  ] = await Promise.all([
    prisma.bike.count({ where: { status: { not: 'DECOMMISSIONED' } } }),
    prisma.bike.count({ where: { status: 'OUT' } }),
    prisma.booking.count({
      where: { createdAt: { gte: startOfDay, lt: endOfDay } },
    }),
    prisma.booking.count({ where: { status: 'ACTIVE' } }),
    prisma.payment.aggregate({
      where: { status: 'COMPLETED', type: 'BOOKING_PAYMENT' },
      _sum: { amount: true },
    }),
    prisma.payment.aggregate({
      where: {
        status: 'COMPLETED',
        type: 'BOOKING_PAYMENT',
        createdAt: { gte: startOfDay, lt: endOfDay },
      },
      _sum: { amount: true },
    }),
    prisma.customer.count(),
  ]);

  return {
    totalBikes,
    activeBikes,
    todayBookings,
    activeBookings,
    totalRevenue: totalRevenue._sum.amount || 0,
    todayRevenue: todayRevenue._sum.amount || 0,
    totalCustomers,
  };
}

/**
 * Get daily revenue breakdown for a date range.
 */
export async function getDailyAnalytics(startDate, endDate) {
  const payments = await prisma.payment.findMany({
    where: {
      status: 'COMPLETED',
      type: 'BOOKING_PAYMENT',
      createdAt: {
        gte: new Date(startDate),
        lte: new Date(endDate),
      },
    },
    select: {
      amount: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'asc' },
  });

  // Group by date
  const dailyMap = {};
  for (const payment of payments) {
    const dateKey = payment.createdAt.toISOString().slice(0, 10);
    if (!dailyMap[dateKey]) {
      dailyMap[dateKey] = { date: dateKey, revenue: 0, count: 0 };
    }
    dailyMap[dateKey].revenue += payment.amount;
    dailyMap[dateKey].count += 1;
  }

  return Object.values(dailyMap);
}

/**
 * Get monthly revenue breakdown for a given year.
 */
export async function getMonthlyAnalytics(year) {
  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year + 1, 0, 1);

  const payments = await prisma.payment.findMany({
    where: {
      status: 'COMPLETED',
      type: 'BOOKING_PAYMENT',
      createdAt: {
        gte: startOfYear,
        lt: endOfYear,
      },
    },
    select: {
      amount: true,
      createdAt: true,
    },
  });

  // Group by month
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    monthName: new Date(year, i).toLocaleString('en', { month: 'long' }),
    revenue: 0,
    count: 0,
  }));

  for (const payment of payments) {
    const month = payment.createdAt.getMonth();
    monthlyData[month].revenue += payment.amount;
    monthlyData[month].count += 1;
  }

  return monthlyData;
}
