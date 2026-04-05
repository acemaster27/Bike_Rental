import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { auth as authApi } from '../../api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import GlassCard from '../../components/ui/GlassCard';

export function StaffLogin() {
  const navigate = useNavigate();
  const { staffLogin, isAuthenticated, isStaff } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && isStaff) {
    navigate('/staff/dashboard', { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await staffLogin({ email, password });
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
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
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Staff Login</h1>
          <p className="text-gray-500 dark:text-gray-400">Access your employee or admin panel</p>
        </div>

        <GlassCard hover={false}>
          {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@snaprides.com" required />
            <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            <Button type="submit" size="lg" className="w-full" loading={loading}>Sign In</Button>
          </form>
          <div className="mt-4 text-center">
            <Link to="/staff/forgot-password" className="text-sm text-snap-yellow hover:underline">Forgot Password?</Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Forgot Password</h1>
          <p className="text-gray-500 dark:text-gray-400">Enter your email to receive a reset link</p>
        </div>
        <GlassCard hover={false}>
          {sent ? (
            <div className="text-center py-4">
              <div className="text-4xl mb-4">✉️</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Check Your Email</h3>
              <p className="text-sm text-gray-500 mb-4">We've sent a password reset link to <span className="font-medium">{email}</span></p>
              <Link to="/staff/login"><Button variant="ghost">Back to Login</Button></Link>
            </div>
          ) : (
            <>
              {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@snaprides.com" required />
                <Button type="submit" size="lg" className="w-full" loading={loading}>Send Reset Link</Button>
              </form>
              <div className="mt-4 text-center">
                <Link to="/staff/login" className="text-sm text-gray-500 hover:text-snap-yellow">Back to Login</Link>
              </div>
            </>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

export function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const token = new URLSearchParams(window.location.search).get('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    setLoading(true);
    setError('');
    try {
      await authApi.resetPassword({ token, password });
      navigate('/staff/login');
    } catch (err) {
      setError(err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Reset Password</h1>
          <p className="text-gray-500 dark:text-gray-400">Enter your new password</p>
        </div>
        <GlassCard hover={false}>
          {error && <div className="bg-danger/10 text-danger text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="New Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            <Input label="Confirm Password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" required />
            <Button type="submit" size="lg" className="w-full" loading={loading}>Reset Password</Button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}
