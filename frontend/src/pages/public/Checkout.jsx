import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { bikes as bikesApi, bookings as bookingsApi } from '../../api';
import {
  formatCurrency, formatDateTime, DURATION_TYPES, DURATION_PRICE_KEY,
  LOCATIONS, calculateEndTime, getMinDateTime,
} from '../../utils';
import Button from '../../components/ui/Button';
import GlassCard from '../../components/ui/GlassCard';
import OTPInput from '../../components/shared/OTPInput';
import PriceBreakdown from '../../components/shared/PriceBreakdown';
import Input from '../../components/ui/Input';
import { PageLoader } from '../../components/ui/Spinner';

const STEPS = ['Details', 'Add-ons', 'Verify', 'Payment'];

export default function Checkout() {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const { searchParams, selectedBike, setSelectedBike, addons, setAddons, setBookingResult } = useBooking();
  const { user, isAuthenticated, isCustomer, sendOtp, verifyOtp } = useAuth();

  const [step, setStep] = useState(0);
  const [bike, setBike] = useState(selectedBike);
  const [loading, setLoading] = useState(!selectedBike);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // OTP state
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);

  // Booking details
  const [durationType, setDurationType] = useState(searchParams.durationType || 'DAY');
  const [startTime, setStartTime] = useState(searchParams.startTime || '');
  const [helmets, setHelmets] = useState(addons.helmets || 0);

  useEffect(() => {
    if (!selectedBike) {
      const fetchBike = async () => {
        try {
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          tomorrow.setHours(9, 0, 0, 0);
          const data = await bikesApi.getAvailable({
            startTime: startTime ? new Date(startTime).toISOString() : tomorrow.toISOString(),
            durationType,
          });
          const found = data.bikes?.find(b => b.id === bikeId);
          if (found) { setBike(found); setSelectedBike(found); }
        } catch {}
        setLoading(false);
      };
      fetchBike();
    }
  }, [bikeId]);

  useEffect(() => {
    if (isAuthenticated && isCustomer && step === 2) {
      setStep(3);
    }
  }, [isAuthenticated, isCustomer, step]);

  if (loading) return <PageLoader />;
  if (!bike) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Bike Not Available</h2>
      <Button onClick={() => navigate('/bikes')}>Browse Bikes</Button>
    </div>
  );

  const priceKey = DURATION_PRICE_KEY[durationType];
  const rentalAmount = bike[priceKey] || 0;
  const endTime = startTime ? calculateEndTime(startTime, durationType) : null;

  // Price items
  const helmetPrice = helmets * 50; // Default helmet price, would come from config
  const subtotal = rentalAmount + helmetPrice + bike.cautionDeposit;
  const priceItems = [
    { label: `Rental (${DURATION_TYPES.find(d => d.value === durationType)?.label})`, value: formatCurrency(rentalAmount) },
    ...(helmets > 0 ? [{ label: `Helmets × ${helmets}`, value: formatCurrency(helmetPrice) }] : []),
    { label: 'Caution Deposit', value: formatCurrency(bike.cautionDeposit), muted: true },
  ];

  const handleSendOtp = async () => {
    if (!phone || phone.length < 10 || !name) return;
    setOtpLoading(true);
    setError('');
    try {
      await sendOtp({ phone, name });
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (otp) => {
    setOtpLoading(true);
    setError('');
    try {
      await verifyOtp({ phone, otp });
      setStep(3);
    } catch (err) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleSubmitBooking = async () => {
    if (!startTime) { setError('Please select a start time'); return; }
    setSubmitting(true);
    setError('');
    try {
      const data = await bookingsApi.create({
        bikeId: bike.id,
        durationType,
        startTime: new Date(startTime).toISOString(),
        helmetsRequested: helmets,
      });
      setBookingResult(data);
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        navigate('/booking/success');
      }
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow transition-colors mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">Complete Your Booking</h1>

      {/* Progress Steps */}
      <div className="flex items-center gap-1 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1 flex items-center">
            <div className={`flex items-center gap-2 ${i <= step ? 'text-snap-yellow' : 'text-gray-400 dark:text-gray-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step ? 'bg-snap-yellow text-gray-900' :
                i === step ? 'bg-snap-yellow/20 text-snap-yellow border-2 border-snap-yellow' :
                'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className="text-xs font-medium hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 rounded ${i < step ? 'bg-snap-yellow' : 'bg-gray-200 dark:bg-gray-800'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Bike Summary */}
      <GlassCard hover={false} className="mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex-shrink-0 overflow-hidden">
          {bike.imageUrl ? (
            <img src={bike.imageUrl} alt={bike.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl">🏍️</div>
          )}
        </div>
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white">{bike.name}</h3>
          <p className="text-sm text-gray-500">{bike.model} · {bike.registrationNumber}</p>
        </div>
      </GlassCard>

      {error && (
        <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-6">{error}</div>
      )}

      {/* Step Content */}
      {step === 0 && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Start Time</label>
              <input type="datetime-local" value={startTime} min={getMinDateTime()} onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Duration</label>
              <select value={durationType} onChange={(e) => setDurationType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all appearance-none"
              >
                {DURATION_TYPES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
          </div>
          {startTime && endTime && (
            <GlassCard hover={false} className="bg-gray-50 dark:bg-gray-800/50 !p-4">
              <div className="flex justify-between text-sm">
                <div>
                  <p className="text-gray-500 text-xs mb-1">Pickup</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatDateTime(startTime)}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-xs mb-1">Return By</p>
                  <p className="font-medium text-gray-900 dark:text-white">{formatDateTime(endTime)}</p>
                </div>
              </div>
            </GlassCard>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Location</label>
            <select value={searchParams.location}
              className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all appearance-none"
              disabled
            >
              {LOCATIONS.map(l => <option key={l.id} value={l.id}>{l.name} — {l.address}</option>)}
            </select>
          </div>
          <Button size="lg" className="w-full" onClick={() => startTime ? setStep(1) : setError('Please select a start time')}>
            Continue →
          </Button>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add-ons</h3>
          <GlassCard hover={false} className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white">🪖 Helmet</h4>
              <p className="text-sm text-gray-500">₹50 per helmet</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setHelmets(Math.max(0, helmets - 1))}
                className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-bold"
              >−</button>
              <span className="w-8 text-center font-bold text-gray-900 dark:text-white">{helmets}</span>
              <button onClick={() => setHelmets(Math.min(2, helmets + 1))}
                className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-bold"
              >+</button>
            </div>
          </GlassCard>

          <PriceBreakdown items={priceItems} total={subtotal} />

          <div className="flex gap-3">
            <Button variant="ghost" size="lg" onClick={() => setStep(0)} className="flex-1">← Back</Button>
            <Button size="lg" onClick={() => { setAddons({ helmets }); setStep(isAuthenticated && isCustomer ? 3 : 2); }} className="flex-1">
              Continue →
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <div className="text-center mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Verify Your Phone</h3>
            <p className="text-sm text-gray-500">We'll send an OTP to verify your identity</p>
          </div>

          {!otpSent ? (
            <div className="space-y-4 max-w-sm mx-auto">
              <Input label="Your Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" />
              <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" maxLength={10} />
              <Button size="lg" className="w-full" onClick={handleSendOtp} loading={otpLoading} disabled={!phone || phone.length < 10 || !name}>
                Send OTP
              </Button>
            </div>
          ) : (
            <div className="space-y-6 max-w-sm mx-auto text-center">
              <p className="text-sm text-gray-500">OTP sent to <span className="font-medium text-gray-900 dark:text-white">+91 {phone}</span></p>
              <OTPInput onComplete={handleVerifyOtp} disabled={otpLoading} />
              {otpLoading && <p className="text-sm text-snap-yellow">Verifying...</p>}
              <button onClick={() => { setOtpSent(false); setError(''); }} className="text-sm text-gray-500 hover:text-snap-yellow">
                Change number
              </button>
            </div>
          )}

          <div className="flex justify-center">
            <Button variant="ghost" size="sm" onClick={() => setStep(1)}>← Back</Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Review & Pay</h3>

          <PriceBreakdown items={priceItems} total={subtotal} />

          <GlassCard hover={false} className="!p-4 bg-cyan-frost/5 border-cyan-frost/20">
            <div className="flex items-start gap-3">
              <span className="text-cyan-frost text-lg">🔒</span>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Secure Payment via Stripe</p>
                <p className="text-xs text-gray-500">You'll be redirected to Stripe's secure checkout</p>
              </div>
            </div>
          </GlassCard>

          <div className="flex gap-3">
            <Button variant="ghost" size="lg" onClick={() => setStep(1)} className="flex-1">← Back</Button>
            <Button size="lg" onClick={handleSubmitBooking} loading={submitting} className="flex-1">
              Pay {formatCurrency(subtotal)}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
