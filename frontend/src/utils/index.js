// ─── Formatting Utilities ───────────────────────────────────────────

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatTime(date) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function formatPhone(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
}

export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
}

// ─── Constants ──────────────────────────────────────────────────────

export const LOCATIONS = [
  { id: 'lalpur', name: 'Lalpur', address: 'Near Lalpur Chowk, Ranchi' },
  { id: 'kanke-road', name: 'Kanke Road', address: 'Kanke Road, Near RIMS, Ranchi' },
  { id: 'ranchi-station', name: 'Ranchi Station', address: 'Railway Station Road, Ranchi' },
];

export const DURATION_TYPES = [
  { value: 'EIGHT_HOURS', label: '8 Hours', short: '8h' },
  { value: 'DAY', label: '1 Day', short: '1D' },
  { value: 'WEEK', label: '1 Week', short: '1W' },
  { value: 'MONTH', label: '1 Month', short: '1M' },
];

export const DURATION_PRICE_KEY = {
  EIGHT_HOURS: 'price8hrs',
  DAY: 'priceDay',
  WEEK: 'priceWeek',
  MONTH: 'priceMonth',
};

export const BOOKING_STATUS_CONFIG = {
  PENDING_PAYMENT: { label: 'Pending Payment', color: 'bg-warning', textColor: 'text-gray-900' },
  CONFIRMED: { label: 'Confirmed', color: 'bg-info', textColor: 'text-white' },
  ACTIVE: { label: 'Active', color: 'bg-snap-yellow', textColor: 'text-gray-900' },
  COMPLETED: { label: 'Completed', color: 'bg-cyan-frost', textColor: 'text-gray-900' },
  CANCELLED: { label: 'Cancelled', color: 'bg-danger', textColor: 'text-white' },
};

export const BIKE_STATUS_CONFIG = {
  AVAILABLE: { label: 'Available', color: 'bg-cyan-frost', textColor: 'text-gray-900' },
  OUT: { label: 'On Rent', color: 'bg-snap-yellow', textColor: 'text-gray-900' },
  REPAIR: { label: 'Under Repair', color: 'bg-danger', textColor: 'text-white' },
  DECOMMISSIONED: { label: 'Decommissioned', color: 'bg-gray-500', textColor: 'text-white' },
};

export function getPriceForDuration(bike, durationType) {
  const key = DURATION_PRICE_KEY[durationType];
  return bike?.[key] || 0;
}

export function calculateEndTime(startTime, durationType) {
  const start = new Date(startTime);
  switch (durationType) {
    case 'EIGHT_HOURS': return new Date(start.getTime() + 8 * 60 * 60 * 1000);
    case 'DAY': return new Date(start.getTime() + 24 * 60 * 60 * 1000);
    case 'WEEK': return new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    case 'MONTH': {
      const end = new Date(start);
      end.setMonth(end.getMonth() + 1);
      return end;
    }
    default: return start;
  }
}

export function getMinDateTime() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}
