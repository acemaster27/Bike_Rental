// ─── Centralized API Layer ──────────────────────────────────────────
// All requests go through this utility for consistent error handling,
// auth headers, and base URL configuration.

const API_BASE = '/api';

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(endpoint, options = {}) {
  const { body, method = 'GET', headers = {} } = options;

  const config = {
    method,
    credentials: 'include',
    headers: {
      ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  };

  if (body) {
    config.body = body instanceof FormData ? body : JSON.stringify(body);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(data.message || 'Something went wrong', res.status, data);
  }

  return data;
}

// ─── Auth ───────────────────────────────────────────────────────────
export const auth = {
  sendOtp: (payload) => request('/auth/send-otp', { method: 'POST', body: payload }),
  verifyOtp: (payload) => request('/auth/verify-otp', { method: 'POST', body: payload }),
  staffLogin: (payload) => request('/auth/staff/login', { method: 'POST', body: payload }),
  forgotPassword: (email) => request('/auth/staff/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (payload) => request('/auth/staff/reset-password', { method: 'POST', body: payload }),
  getMe: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
};

// ─── Customer / Public ──────────────────────────────────────────────
export const bikes = {
  getAvailable: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/bikes/available?${qs}`);
  },
};

export const bookings = {
  create: (payload) => request('/bookings', { method: 'POST', body: payload }),
  getMine: () => request('/bookings/mine'),
  getById: (id) => request(`/bookings/${id}`),
};

// ─── Employee ───────────────────────────────────────────────────────
export const employee = {
  getBookings: (params) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/employee/bookings?${qs}`);
  },
  getBooking: (id) => request(`/employee/bookings/${id}`),
  createOffline: (payload) => request('/employee/bookings/offline', { method: 'POST', body: payload }),
  markPickup: (id) => request(`/employee/bookings/${id}/pickup`, { method: 'PATCH' }),
  processReturn: (id, payload) => request(`/employee/bookings/${id}/return`, { method: 'PATCH', body: payload }),
  cancelBooking: (id, reason) => request(`/employee/bookings/${id}/cancel`, { method: 'PATCH', body: { reason } }),
  getBill: (id) => request(`/employee/bookings/${id}/bill`),
  getBikes: () => request('/employee/bikes'),
  markRepair: (id) => request(`/employee/bikes/${id}/repair`, { method: 'PATCH' }),
  markAvailable: (id) => request(`/employee/bikes/${id}/available`, { method: 'PATCH' }),
};

// ─── Owner ──────────────────────────────────────────────────────────
export const owner = {
  getDashboard: () => request('/owner/dashboard'),
  getDailyAnalytics: (params) => {
    const qs = params ? new URLSearchParams(params).toString() : '';
    return request(`/owner/analytics/daily${qs ? `?${qs}` : ''}`);
  },
  getMonthlyAnalytics: (year) => request(`/owner/analytics/monthly${year ? `?year=${year}` : ''}`),
  // Staff management
  getStaff: () => request('/owner/staff'),
  createStaff: (payload) => request('/owner/staff', { method: 'POST', body: payload }),
  deleteStaff: (id) => request(`/owner/staff/${id}`, { method: 'DELETE' }),
  // Bike management
  getBikes: () => request('/owner/bikes'),
  createBike: (payload) => request('/owner/bikes', { method: 'POST', body: payload }),
  updateBike: (id, payload) => request(`/owner/bikes/${id}`, { method: 'PUT', body: payload }),
  deleteBike: (id) => request(`/owner/bikes/${id}`, { method: 'DELETE' }),
  // Platform config
  getConfig: () => request('/owner/config'),
  updateConfig: (payload) => request('/owner/config', { method: 'PUT', body: payload }),
};

export { ApiError };
