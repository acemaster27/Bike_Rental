import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { employee } from '../../api';
import StatCard from '../../components/shared/StatCard';
import { formatDateTime, BOOKING_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';

export default function EmployeeDashboard() {
  const [bookingsList, setBookingsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const data = await employee.getBookings({ date: today, limit: 50 });
        setBookingsList(data.bookings || []);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <PageLoader />;

  const confirmed = bookingsList.filter(b => b.status === 'CONFIRMED');
  const active = bookingsList.filter(b => b.status === 'ACTIVE');
  const completed = bookingsList.filter(b => b.status === 'COMPLETED');

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Today's Overview</h1>
        <p className="text-gray-500 dark:text-gray-400">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Today" value={bookingsList.length}
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          color="yellow"
        />
        <StatCard title="Pending Pickup" value={confirmed.length}
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          color="info"
        />
        <StatCard title="Active Rides" value={active.length}
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
          color="cyan"
        />
        <StatCard title="Completed" value={completed.length}
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" /></svg>}
          color="cyan"
        />
      </div>

      {/* Pending Pickups */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Pending Pickups</h2>
          <Link to="/staff/bookings"><Button variant="ghost" size="sm">View All →</Button></Link>
        </div>
        {confirmed.length === 0 ? (
          <div className="text-center py-8 text-gray-400 bg-gray-50 dark:bg-gray-900 rounded-2xl">No pending pickups today</div>
        ) : (
          <div className="space-y-3">
            {confirmed.slice(0, 5).map(booking => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>

      {/* Active Rides */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Active Rides</h2>
        {active.length === 0 ? (
          <div className="text-center py-8 text-gray-400 bg-gray-50 dark:bg-gray-900 rounded-2xl">No active rides right now</div>
        ) : (
          <div className="space-y-3">
            {active.map(booking => (
              <BookingRow key={booking.id} booking={booking} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingRow({ booking }) {
  return (
    <Link to={`/staff/bookings/${booking.id}`}
      className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-snap-yellow/10 rounded-lg flex items-center justify-center font-bold text-snap-yellow text-sm">
          {booking.customer?.name?.[0]?.toUpperCase() || '?'}
        </div>
        <div>
          <p className="font-medium text-gray-900 dark:text-white text-sm">{booking.customer?.name}</p>
          <p className="text-xs text-gray-500">{booking.bike?.name} · {booking.bookingCode}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-400 hidden sm:block">{formatDateTime(booking.startTime)}</span>
        <StatusBadge status={booking.status} config={BOOKING_STATUS_CONFIG} />
      </div>
    </Link>
  );
}
