import { getDashboardStats, getDailyAnalytics, getMonthlyAnalytics } from '../services/analytics.js';
import { catchAsync } from '../utils/errors.js';

/**
 * GET /api/owner/dashboard — Dashboard summary stats.
 */
export const getDashboardController = catchAsync(async (req, res) => {
  const stats = await getDashboardStats();
  res.status(200).json({ success: true, stats });
});

/**
 * GET /api/owner/analytics/daily — Daily revenue breakdown.
 * Query params: startDate, endDate (ISO date strings)
 */
export const getDailyAnalyticsController = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;

  // Default to last 30 days if not specified
  const end = endDate ? new Date(endDate) : new Date();
  const start = startDate
    ? new Date(startDate)
    : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

  const data = await getDailyAnalytics(start, end);
  res.status(200).json({ success: true, data });
});

/**
 * GET /api/owner/analytics/monthly — Monthly revenue breakdown.
 * Query params: year (number)
 */
export const getMonthlyAnalyticsController = catchAsync(async (req, res) => {
  const year = req.query.year ? parseInt(req.query.year) : new Date().getFullYear();
  const data = await getMonthlyAnalytics(year);
  res.status(200).json({ success: true, data });
});
