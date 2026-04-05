import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';

export function BookingSuccess() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-cyan-frost/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in-up">
        <svg className="w-10 h-10 text-cyan-frost" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3 animate-fade-in-up stagger-1 opacity-0">Booking Confirmed! 🎉</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8 animate-fade-in-up stagger-2 opacity-0">
        Your payment was successful. You'll receive a confirmation SMS with your booking code shortly.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center animate-fade-in-up stagger-3 opacity-0">
        <Link to="/my-bookings"><Button size="lg">View My Bookings</Button></Link>
        <Link to="/"><Button variant="ghost" size="lg">Back to Home</Button></Link>
      </div>
    </div>
  );
}

export function BookingCancel() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-danger/20 rounded-full flex items-center justify-center mx-auto mb-6 animate-fade-in-up">
        <svg className="w-10 h-10 text-danger" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Payment Cancelled</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">
        Your payment was not completed. Your booking has not been confirmed. You can try again anytime.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/bikes"><Button size="lg">Try Again</Button></Link>
        <Link to="/"><Button variant="ghost" size="lg">Back to Home</Button></Link>
      </div>
    </div>
  );
}

export function TrackBooking() {
  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Track Your Booking</h1>
        <p className="text-gray-500 dark:text-gray-400">Enter your booking code to check status</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); const code = e.target.code.value; if (code) window.location.href = `/booking/${code}`; }}
        className="space-y-4"
      >
        <input name="code" type="text" placeholder="Enter booking code (e.g. SR-XXXXXX)"
          className="w-full px-4 py-4 rounded-xl text-center text-lg font-mono uppercase tracking-widest bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all"
          required
        />
        <Button type="submit" size="lg" className="w-full">Track Booking</Button>
      </form>
    </div>
  );
}

export function BookingStatus() {
  // This would normally fetch booking by code from URL params
  // For now, show a placeholder that redirects to appropriate view
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-snap-yellow/20 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-snap-yellow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Booking Status</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Your booking details will appear here once the system retrieves them.
      </p>
      <Link to="/booking/track"><Button variant="ghost">← Back to Track</Button></Link>
    </div>
  );
}
