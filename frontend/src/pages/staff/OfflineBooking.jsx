import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { employee, bikes as bikesApi } from '../../api';
import { useBooking } from '../../context/BookingContext';
import {
  formatCurrency, DURATION_TYPES, DURATION_PRICE_KEY,
  LOCATIONS, calculateEndTime, getMinDateTime, formatDateTime,
} from '../../utils';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlassCard from '../../components/ui/GlassCard';
import PriceBreakdown from '../../components/shared/PriceBreakdown';
import { PageLoader } from '../../components/ui/Spinner';

export default function OfflineBooking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [bikesList, setBikesList] = useState([]);
  const [bikesLoading, setBikesLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    bikeId: '',
    durationType: 'DAY',
    startTime: '',
    helmetsRequested: 0,
    paymentMethod: 'CASH',
  });

  const selectedBike = bikesList.find(b => b.id === form.bikeId);
  const endTime = form.startTime ? calculateEndTime(form.startTime, form.durationType) : null;
  const rentalAmount = selectedBike ? selectedBike[DURATION_PRICE_KEY[form.durationType]] : 0;
  const helmetPrice = form.helmetsRequested * 50;
  const subtotal = rentalAmount + helmetPrice + (selectedBike?.cautionDeposit || 0);

  const fetchBikes = async () => {
    if (!form.startTime) return;
    setBikesLoading(true);
    try {
      const data = await bikesApi.getAvailable({
        startTime: new Date(form.startTime).toISOString(),
        durationType: form.durationType,
      });
      setBikesList(data.bikes || []);
    } catch {}
    setBikesLoading(false);
  };

  useEffect(() => {
    if (form.startTime) fetchBikes();
  }, [form.startTime, form.durationType]);

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await employee.createOffline({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        bikeId: form.bikeId,
        durationType: form.durationType,
        startTime: new Date(form.startTime).toISOString(),
        helmetsRequested: form.helmetsRequested,
        paymentMethod: form.paymentMethod,
      });
      setSuccess(data.booking);
    } catch (err) {
      setError(err.message || 'Failed to create booking');
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto py-16 text-center">
        <div className="w-20 h-20 bg-cyan-frost/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-cyan-frost" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Booking Created!</h2>
        <p className="text-gray-500 mb-2 font-mono">{success.bookingCode}</p>
        <p className="text-sm text-gray-400 mb-8">SMS confirmation sent to {form.customerPhone}</p>
        <div className="flex gap-3 justify-center">
          <Button onClick={() => navigate(`/staff/bookings/${success.id}`)}>View Booking</Button>
          <Button variant="ghost" onClick={() => { setSuccess(null); setStep(0); setForm({ customerName: '', customerPhone: '', bikeId: '', durationType: 'DAY', startTime: '', helmetsRequested: 0, paymentMethod: 'CASH' }); }}>
            New Booking
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Walk-in Booking</h1>

      {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-6">{error}</div>}

      <div className="max-w-2xl space-y-6">
        {/* Customer */}
        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Customer Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Name" value={form.customerName} onChange={e => update('customerName', e.target.value)} placeholder="Customer name" required />
            <Input label="Phone" value={form.customerPhone} onChange={e => update('customerPhone', e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit number" maxLength={10} required />
          </div>
        </GlassCard>

        {/* Rental Details */}
        <GlassCard hover={false}>
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Rental Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start Time</label>
              <input type="datetime-local" value={form.startTime} min={getMinDateTime()} onChange={e => update('startTime', e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Duration</label>
              <select value={form.durationType} onChange={e => update('durationType', e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all appearance-none"
              >
                {DURATION_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
          </div>

          {/* Bike selection */}
          {bikesLoading ? <p className="text-sm text-gray-500">Finding available bikes...</p> : bikesList.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Select Bike</label>
              <select value={form.bikeId} onChange={e => update('bikeId', e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all appearance-none"
              >
                <option value="">Choose a bike...</option>
                {bikesList.map(b => (
                  <option key={b.id} value={b.id}>{b.name} — {b.registrationNumber} ({formatCurrency(b[DURATION_PRICE_KEY[form.durationType]])})</option>
                ))}
              </select>
            </div>
          )}
        </GlassCard>

        {/* Add-ons & Payment */}
        {selectedBike && (
          <GlassCard hover={false}>
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Add-ons & Payment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Helmets</label>
                <select value={form.helmetsRequested} onChange={e => update('helmetsRequested', parseInt(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all appearance-none"
                >
                  <option value={0}>No helmet</option>
                  <option value={1}>1 Helmet (₹50)</option>
                  <option value={2}>2 Helmets (₹100)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Payment Method</label>
                <select value={form.paymentMethod} onChange={e => update('paymentMethod', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 transition-all appearance-none"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
            </div>

            <PriceBreakdown
              items={[
                { label: 'Rental', value: formatCurrency(rentalAmount) },
                ...(helmetPrice > 0 ? [{ label: `Helmets × ${form.helmetsRequested}`, value: formatCurrency(helmetPrice) }] : []),
                { label: 'Deposit', value: formatCurrency(selectedBike.cautionDeposit), muted: true },
              ]}
              total={subtotal}
              className="mb-4"
            />

            <Button size="lg" className="w-full" onClick={handleSubmit} loading={loading}
              disabled={!form.customerName || !form.customerPhone || !form.bikeId || !form.startTime}
            >
              Create Booking — {formatCurrency(subtotal)}
            </Button>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
