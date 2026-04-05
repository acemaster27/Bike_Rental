import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookings as bookingsApi } from '../../api';
import { formatDateTime, BOOKING_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';
import EmptyState from '../../components/ui/EmptyState';

export default function MyBookings() {
  const [bookingsList, setBookingsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await bookingsApi.getMine();
        setBookingsList(data.bookings || []);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Bookings</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">View and track all your rentals</p>

      {bookingsList.length === 0 ? (
        <EmptyState
          icon={<svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
          title="No bookings yet"
          description="Browse our bike collection and book your first ride!"
          action={<Link to="/bikes"><Button>Browse Bikes</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {bookingsList.map((booking, i) => (
            <Link key={booking.id} to={`/my-bookings/${booking.id}`}
              className="block animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-lg hover:shadow-snap-yellow/5 hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl">
                      🏍️
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">{booking.bike?.name || 'Bike'}</h3>
                      <p className="text-xs text-gray-500 font-mono">{booking.bookingCode}</p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} config={BOOKING_STATUS_CONFIG} />
                </div>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>{formatDateTime(booking.startTime)}</span>
                  <span className="text-snap-yellow font-medium">View Details →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
