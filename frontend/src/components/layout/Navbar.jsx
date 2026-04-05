import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import Button from '../ui/Button';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggle } = useTheme();
  const { user, isAuthenticated, isCustomer, isStaff, isOwner, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-snap-yellow'
        : 'text-gray-600 dark:text-gray-300 hover:text-snap-yellow'
    }`;

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200/50 dark:border-gray-800/50 bg-white/80 dark:bg-black/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-snap-yellow rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5 text-gray-900" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L15 8H9L12 2ZM7 10C4.24 10 2 12.24 2 15C2 17.76 4.24 20 7 20C9.76 20 12 17.76 12 15H7V10ZM17 10V15H12C12 17.76 14.24 20 17 20C19.76 20 22 17.76 22 15C22 12.24 19.76 10 17 10Z"/>
              </svg>
            </div>
            <div>
              <span className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">Snap</span>
              <span className="text-lg font-bold text-snap-yellow tracking-tight"> Rides</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink to="/" className={navLinkClass} end>Home</NavLink>
            <NavLink to="/bikes" className={navLinkClass}>Bikes</NavLink>
            <NavLink to="/booking/track" className={navLinkClass}>Track Booking</NavLink>

            {isAuthenticated && isCustomer && (
              <NavLink to="/my-bookings" className={navLinkClass}>My Bookings</NavLink>
            )}
            {isAuthenticated && isStaff && (
              <NavLink to="/staff/dashboard" className={navLinkClass}>Dashboard</NavLink>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={toggle}
              className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? (
                <svg className="w-5 h-5 text-snap-yellow" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-500">{isStaff ? user?.role : 'Customer'}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Logout</Button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/verify">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/staff/login">
                  <Button variant="outline" size="sm">Staff</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {mobileOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-gray-800 py-4 space-y-1 animate-fade-in">
            <MobileLink to="/" onClick={() => setMobileOpen(false)}>Home</MobileLink>
            <MobileLink to="/bikes" onClick={() => setMobileOpen(false)}>Browse Bikes</MobileLink>
            <MobileLink to="/booking/track" onClick={() => setMobileOpen(false)}>Track Booking</MobileLink>
            {isAuthenticated && isCustomer && (
              <MobileLink to="/my-bookings" onClick={() => setMobileOpen(false)}>My Bookings</MobileLink>
            )}
            {isAuthenticated && isStaff && (
              <>
                <MobileLink to="/staff/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</MobileLink>
                <MobileLink to="/staff/bookings" onClick={() => setMobileOpen(false)}>Bookings</MobileLink>
                <MobileLink to="/staff/bikes" onClick={() => setMobileOpen(false)}>Bikes</MobileLink>
                {isOwner && (
                  <>
                    <MobileLink to="/owner/dashboard" onClick={() => setMobileOpen(false)}>Owner Panel</MobileLink>
                  </>
                )}
              </>
            )}
            <div className="pt-3 border-t border-gray-200 dark:border-gray-800 mt-3">
              {isAuthenticated ? (
                <button onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="block w-full text-left px-4 py-2 text-sm text-danger"
                >
                  Logout ({user?.name})
                </button>
              ) : (
                <div className="flex gap-2 px-4">
                  <Link to="/verify" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" size="sm" className="w-full">Login</Button>
                  </Link>
                  <Link to="/staff/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">Staff</Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

function MobileLink({ to, children, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
          isActive
            ? 'bg-snap-yellow/10 text-snap-yellow'
            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
        }`
      }
    >
      {children}
    </NavLink>
  );
}
