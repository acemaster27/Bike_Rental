import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import OTPInput from '../../components/shared/OTPInput';
import GlassCard from '../../components/ui/GlassCard';

export default function VerifyPhone() {
  const navigate = useNavigate();
  const { sendOtp, verifyOtp, isAuthenticated, isCustomer } = useAuth();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && isCustomer) {
    navigate('/my-bookings', { replace: true });
    return null;
  }

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 10 || !name) return;
    setLoading(true);
    setError('');
    try {
      await sendOtp({ phone, name });
      setOtpSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (otp) => {
    setLoading(true);
    setError('');
    try {
      await verifyOtp({ phone, otp });
      navigate('/my-bookings');
    } catch (err) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-snap-yellow/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-snap-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {otpSent ? 'Enter OTP' : 'Customer Login'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            {otpSent ? `We sent a 6-digit code to +91 ${phone}` : 'Verify your phone number to manage bookings'}
          </p>
        </div>

        <GlassCard hover={false}>
          {error && (
            <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-4">{error}</div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" required />
              <Input label="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" maxLength={10} required />
              <Button type="submit" size="lg" className="w-full" loading={loading} disabled={phone.length < 10 || !name}>
                Send OTP
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              <OTPInput onComplete={handleVerify} disabled={loading} />
              {loading && <p className="text-center text-sm text-snap-yellow">Verifying...</p>}
              <div className="flex flex-col items-center gap-2">
                <button onClick={() => handleSendOtp({ preventDefault: () => {} })} className="text-sm text-snap-yellow hover:underline" disabled={loading}>
                  Resend OTP
                </button>
                <button onClick={() => { setOtpSent(false); setError(''); }} className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  Change Number
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
