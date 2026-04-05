import { createBrowserRouter } from 'react-router-dom';

// Layouts
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import { CustomerRoute, StaffRoute, OwnerRoute } from '../components/layout/ProtectedRoute';

// Public Pages
import LandingPage from '../pages/public/LandingPage';
import BrowseBikes from '../pages/public/BrowseBikes';
import BikeDetail from '../pages/public/BikeDetail';
import Checkout from '../pages/public/Checkout';
import { BookingSuccess, BookingCancel, TrackBooking, BookingStatus } from '../pages/public/BookingPages';

// Customer Pages
import VerifyPhone from '../pages/customer/VerifyPhone';
import MyBookings from '../pages/customer/MyBookings';
import CustomerBookingDetail from '../pages/customer/BookingDetail';

// Staff Auth Pages
import { StaffLogin, ForgotPassword, ResetPassword } from '../pages/staff/AuthPages';

// Staff Panel Pages
import EmployeeDashboard from '../pages/staff/EmployeeDashboard';
import StaffBookings from '../pages/staff/StaffBookings';
import StaffBookingDetail from '../pages/staff/StaffBookingDetail';
import OfflineBooking from '../pages/staff/OfflineBooking';
import BikeStatus from '../pages/staff/BikeStatus';

// Owner Panel Pages
import OwnerDashboard from '../pages/owner/OwnerDashboard';
import { DailyAnalytics, MonthlyAnalytics } from '../pages/owner/Analytics';
import ManageEmployees from '../pages/owner/ManageEmployees';
import { ManageBikes, AddBike, EditBike } from '../pages/owner/ManageBikes';
import PlatformSettings from '../pages/owner/PlatformSettings';

// Utility
import NotFound from '../pages/NotFound';

const router = createBrowserRouter([
  {
    // Public routes with Navbar + Footer
    element: <PublicLayout />,
    children: [
      // ── Public ──────────────────────────────────────────────────
      { path: '/', element: <LandingPage /> },
      { path: '/bikes', element: <BrowseBikes /> },
      { path: '/bikes/:bikeId', element: <BikeDetail /> },
      { path: '/book/:bikeId', element: <Checkout /> },
      { path: '/booking/success', element: <BookingSuccess /> },
      { path: '/booking/cancel', element: <BookingCancel /> },
      { path: '/booking/track', element: <TrackBooking /> },
      { path: '/booking/:bookingCode', element: <BookingStatus /> },

      // ── Customer Auth ───────────────────────────────────────────
      { path: '/verify', element: <VerifyPhone /> },

      // ── Customer Protected ──────────────────────────────────────
      { path: '/my-bookings', element: <CustomerRoute><MyBookings /></CustomerRoute> },
      { path: '/my-bookings/:id', element: <CustomerRoute><CustomerBookingDetail /></CustomerRoute> },

      // ── Staff Auth (public pages inside public layout) ──────────
      { path: '/staff/login', element: <StaffLogin /> },
      { path: '/staff/forgot-password', element: <ForgotPassword /> },
      { path: '/staff/reset-password', element: <ResetPassword /> },

      // ── 404 ─────────────────────────────────────────────────────
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    // Staff panel routes with AdminLayout (Sidebar)
    element: <StaffRoute><AdminLayout /></StaffRoute>,
    children: [
      { path: '/staff/dashboard', element: <EmployeeDashboard /> },
      { path: '/staff/bookings', element: <StaffBookings /> },
      { path: '/staff/bookings/:id', element: <StaffBookingDetail /> },
      { path: '/staff/book', element: <OfflineBooking /> },
      { path: '/staff/bikes', element: <BikeStatus /> },
    ],
  },
  {
    // Owner panel routes with AdminLayout (Sidebar)
    element: <OwnerRoute><AdminLayout /></OwnerRoute>,
    children: [
      { path: '/owner/dashboard', element: <OwnerDashboard /> },
      { path: '/owner/analytics/daily', element: <DailyAnalytics /> },
      { path: '/owner/analytics/monthly', element: <MonthlyAnalytics /> },
      { path: '/owner/employees', element: <ManageEmployees /> },
      { path: '/owner/bikes', element: <ManageBikes /> },
      { path: '/owner/bikes/new', element: <AddBike /> },
      { path: '/owner/bikes/:id/edit', element: <EditBike /> },
      { path: '/owner/settings', element: <PlatformSettings /> },
    ],
  },
]);

export default router;
