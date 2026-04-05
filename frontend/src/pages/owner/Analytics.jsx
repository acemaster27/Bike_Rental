import { useState, useEffect } from 'react';
import { owner } from '../../api';
import { formatCurrency, formatDate } from '../../utils';
import GlassCard from '../../components/ui/GlassCard';
import { PageLoader } from '../../components/ui/Spinner';

export function DailyAnalytics() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const result = await owner.getDailyAnalytics();
        setData(result.data || []);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <PageLoader />;

  const totalRevenue = data.reduce((sum, d) => sum + (d.revenue || 0), 0);
  const totalBookings = data.reduce((sum, d) => sum + (d.bookings || 0), 0);
  const maxRevenue = Math.max(...data.map(d => d.revenue || 0), 1);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Daily Analytics</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">Revenue breakdown for the last 30 days</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <GlassCard hover={false} className="bg-snap-yellow/5 border-snap-yellow/20">
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Total Revenue (30d)</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalRevenue)}</p>
        </GlassCard>
        <GlassCard hover={false}>
          <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Total Bookings (30d)</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{totalBookings}</p>
        </GlassCard>
      </div>

      {/* Bar chart */}
      <GlassCard hover={false}>
        <h3 className="font-bold text-gray-900 dark:text-white mb-6">Daily Revenue</h3>
        <div className="space-y-2">
          {data.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No data available</p>
          ) : (
            data.map((day, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="w-20 text-xs text-gray-500 flex-shrink-0">{formatDate(day.date)}</span>
                <div className="flex-1 h-7 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-snap-yellow to-snap-yellow-hover rounded-lg transition-all duration-500 flex items-center justify-end px-2"
                    style={{ width: `${Math.max(((day.revenue || 0) / maxRevenue) * 100, 2)}%` }}
                  >
                    {day.revenue > 0 && <span className="text-xs font-bold text-gray-900">{formatCurrency(day.revenue)}</span>}
                  </div>
                </div>
                <span className="w-8 text-xs text-gray-400 text-right">{day.bookings || 0}</span>
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}

export function MonthlyAnalytics() {
  const [data, setData] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const result = await owner.getMonthlyAnalytics(year);
        setData(result.data || []);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, [year]);

  if (loading) return <PageLoader />;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const totalRevenue = data.reduce((sum, d) => sum + (d.revenue || 0), 0);
  const maxRevenue = Math.max(...data.map(d => d.revenue || 0), 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Monthly Report</h1>
          <p className="text-gray-500 dark:text-gray-400">Annual revenue breakdown</p>
        </div>
        <select value={year} onChange={e => setYear(parseInt(e.target.value))}
          className="px-4 py-2 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all appearance-none"
        >
          {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <GlassCard hover={false} className="bg-snap-yellow/5 border-snap-yellow/20 mb-8">
        <p className="text-xs uppercase tracking-wider text-gray-500 mb-1">Yearly Revenue ({year})</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalRevenue)}</p>
      </GlassCard>

      {/* Chart */}
      <GlassCard hover={false}>
        <h3 className="font-bold text-gray-900 dark:text-white mb-6">Monthly Breakdown</h3>
        <div className="flex items-end gap-2 h-48 mb-4">
          {months.map((month, i) => {
            const monthData = data.find(d => d.month === i + 1) || {};
            const height = maxRevenue > 0 ? ((monthData.revenue || 0) / maxRevenue) * 100 : 0;
            return (
              <div key={month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end justify-center" style={{ height: '160px' }}>
                  <div
                    className="w-full max-w-[32px] bg-gradient-to-t from-snap-yellow to-snap-yellow-hover rounded-t-lg transition-all duration-500 hover:opacity-80 cursor-default"
                    style={{ height: `${Math.max(height, 2)}%` }}
                    title={formatCurrency(monthData.revenue || 0)}
                  />
                </div>
                <span className="text-xs text-gray-500">{month}</span>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
