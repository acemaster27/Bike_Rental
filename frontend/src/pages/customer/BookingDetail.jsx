import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookings as bookingsApi } from '../../api';
import { formatDateTime, formatCurrency, BOOKING_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import GlassCard from '../../components/ui/GlassCard';
import PriceBreakdown from '../../components/shared/PriceBreakdown';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';

export default function CustomerBookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await bookingsApi.getById(id);
        setBooking(data.booking);
      } catch {}
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return <PageLoader />;
  if (!booking) return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Booking Not Found</h2>
      <Button onClick={() => navigate('/my-bookings')}>Back to My Bookings</Button>
    </div>
  );

  const bill = booking.bill;
  const priceItems = bill ? [
    { label: 'Rental Amount', value: formatCurrency(bill.rentalAmount) },
    ...(bill.helmetCharges > 0 ? [{ label: 'Helmet Charges', value: formatCurrency(bill.helmetCharges) }] : []),
    { label: 'Caution Deposit', value: formatCurrency(bill.cautionDeposit), muted: true },
    ...(bill.lateFee > 0 ? [{ label: 'Late Fee', value: formatCurrency(bill.lateFee), danger: true }] : []),
    ...(bill.damageDeduction > 0 ? [{ label: 'Damage Deduction', value: formatCurrency(bill.damageDeduction), danger: true }] : []),
    ...(bill.refundAmount > 0 ? [{ label: 'Refund', value: formatCurrency(bill.refundAmount), highlight: true }] : []),
  ] : [];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow transition-colors mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Booking Details</h1>
          <p className="text-sm text-gray-500 font-mono">{booking.bookingCode}</p>
        </div>
        <StatusBadge status={booking.status} config={BOOKING_STATUS_CONFIG} />
      </div>

      {/* Bike Info */}
      <GlassCard hover={false} className="mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden flex items-center justify-center text-2xl">
          🏍️
        </div>
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">{booking.bike?.name}</h3>
          <p className="text-sm text-gray-500">{booking.bike?.model} · {booking.bike?.registrationNumber}</p>
        </div>
      </GlassCard>

      {/* Time Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <GlassCard hover={false} className="!p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Pickup</p>
          <p className="font-semibold text-gray-900 dark:text-white">{formatDateTime(booking.startTime)}</p>
        </GlassCard>
        <GlassCard hover={false} className="!p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Return By</p>
          <p className="font-semibold text-gray-900 dark:text-white">{formatDateTime(booking.expectedEndTime)}</p>
        </GlassCard>
      </div>

      {/* Bill */}
      {bill && <PriceBreakdown items={priceItems} total={bill.subtotal} className="mb-6" />}

      {/* Helmets */}
      {booking.helmetsRequested > 0 && (
        <GlassCard hover={false} className="!p-4 mb-6">
          <p className="text-sm text-gray-500">Helmets Requested: <span className="font-medium text-gray-900 dark:text-white">{booking.helmetsRequested}</span></p>
        </GlassCard>
      )}
    </div>
  );
}
