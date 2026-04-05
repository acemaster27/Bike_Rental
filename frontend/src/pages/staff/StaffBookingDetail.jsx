import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employee } from '../../api';
import { formatDateTime, formatCurrency, BOOKING_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import GlassCard from '../../components/ui/GlassCard';
import PriceBreakdown from '../../components/shared/PriceBreakdown';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { PageLoader } from '../../components/ui/Spinner';

export default function StaffBookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');
  const [showReturn, setShowReturn] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [returnData, setReturnData] = useState({ damageDeduction: 0, damageNotes: '' });
  const [cancelReason, setCancelReason] = useState('');

  const fetchData = async () => {
    try {
      const data = await employee.getBooking(id);
      setBooking(data.booking);
      try {
        const billData = await employee.getBill(id);
        setBill(billData.bill);
      } catch {}
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [id]);

  if (loading) return <PageLoader />;
  if (!booking) return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Booking Not Found</h2>
      <Button onClick={() => navigate('/staff/bookings')}>Back</Button>
    </div>
  );

  const handlePickup = async () => {
    setActionLoading('pickup');
    try {
      await employee.markPickup(id);
      await fetchData();
    } catch {}
    setActionLoading('');
  };

  const handleReturn = async () => {
    setActionLoading('return');
    try {
      await employee.processReturn(id, returnData);
      setShowReturn(false);
      await fetchData();
    } catch {}
    setActionLoading('');
  };

  const handleCancel = async () => {
    setActionLoading('cancel');
    try {
      await employee.cancelBooking(id, cancelReason);
      setShowCancel(false);
      await fetchData();
    } catch {}
    setActionLoading('');
  };

  const priceItems = bill ? [
    { label: 'Rental Amount', value: formatCurrency(bill.rentalAmount) },
    ...(bill.helmetCharges > 0 ? [{ label: 'Helmets', value: formatCurrency(bill.helmetCharges) }] : []),
    { label: 'Caution Deposit', value: formatCurrency(bill.cautionDeposit), muted: true },
    ...(bill.lateFee > 0 ? [{ label: 'Late Fee', value: formatCurrency(bill.lateFee), danger: true }] : []),
    ...(bill.damageDeduction > 0 ? [{ label: 'Damage', value: formatCurrency(bill.damageDeduction), danger: true }] : []),
    ...(bill.refundAmount > 0 ? [{ label: 'Refund', value: formatCurrency(bill.refundAmount), highlight: true }] : []),
  ] : [];

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow transition-colors mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Booking Detail</h1>
          <p className="text-sm text-gray-500 font-mono">{booking.bookingCode}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={booking.status} config={BOOKING_STATUS_CONFIG} />
          {booking.source === 'OFFLINE' && <span className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full text-gray-600 dark:text-gray-300">Walk-in</span>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left */}
        <div className="space-y-6">
          <GlassCard hover={false}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Customer</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">{booking.customer?.name}</p>
            <p className="text-sm text-gray-500">{booking.customer?.phone}</p>
          </GlassCard>

          <GlassCard hover={false}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Bike</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">{booking.bike?.name} — {booking.bike?.model}</p>
            <p className="text-sm text-gray-500 font-mono">{booking.bike?.registrationNumber}</p>
          </GlassCard>

          <GlassCard hover={false}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3">Schedule</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Pickup</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatDateTime(booking.startTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Return By</span>
                <span className="font-medium text-gray-900 dark:text-white">{formatDateTime(booking.expectedEndTime)}</span>
              </div>
              {booking.actualEndTime && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Actual Return</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formatDateTime(booking.actualEndTime)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Duration</span>
                <span className="font-medium text-gray-900 dark:text-white">{booking.durationType.replace('_', ' ')}</span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right */}
        <div className="space-y-6">
          {bill && <PriceBreakdown items={priceItems} total={bill.subtotal} />}

          {/* Actions */}
          <div className="space-y-3">
            {booking.status === 'CONFIRMED' && (
              <Button size="lg" className="w-full" onClick={handlePickup} loading={actionLoading === 'pickup'}>
                ✅ Mark Picked Up
              </Button>
            )}
            {booking.status === 'ACTIVE' && (
              <Button size="lg" className="w-full" onClick={() => setShowReturn(true)}>
                📋 Process Return
              </Button>
            )}
            {(booking.status === 'CONFIRMED' || booking.status === 'ACTIVE') && (
              <Button variant="danger" size="lg" className="w-full" onClick={() => setShowCancel(true)}>
                Cancel Booking
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Return Modal */}
      <Modal isOpen={showReturn} onClose={() => setShowReturn(false)} title="Process Return">
        <div className="space-y-4">
          <Input label="Damage Deduction (₹)" type="number" value={returnData.damageDeduction}
            onChange={e => setReturnData(p => ({ ...p, damageDeduction: parseInt(e.target.value) || 0 }))} min={0}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Damage Notes</label>
            <textarea value={returnData.damageNotes} onChange={e => setReturnData(p => ({ ...p, damageNotes: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all"
              placeholder="Any damage notes..." rows={3}
            />
          </div>
          <Button size="lg" className="w-full" onClick={handleReturn} loading={actionLoading === 'return'}>
            Confirm Return
          </Button>
        </div>
      </Modal>

      {/* Cancel Modal */}
      <Modal isOpen={showCancel} onClose={() => setShowCancel(false)} title="Cancel Booking">
        <div className="space-y-4">
          <Input label="Reason" value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Reason for cancellation" />
          <Button variant="danger" size="lg" className="w-full" onClick={handleCancel} loading={actionLoading === 'cancel'}>
            Confirm Cancellation
          </Button>
        </div>
      </Modal>
    </div>
  );
}
