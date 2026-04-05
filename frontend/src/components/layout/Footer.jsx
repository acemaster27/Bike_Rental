import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-snap-yellow rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-gray-900" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2L15 8H9L12 2ZM7 10C4.24 10 2 12.24 2 15C2 17.76 4.24 20 7 20C9.76 20 12 17.76 12 15H7V10ZM17 10V15H12C12 17.76 14.24 20 17 20C19.76 20 22 17.76 22 15C22 12.24 19.76 10 17 10Z"/>
                </svg>
              </div>
              <span className="text-lg font-bold text-white">Snap <span className="text-snap-yellow">Rides</span></span>
            </Link>
            <p className="text-sm leading-relaxed">
              Own the road, rent the road. Premium two-wheeler rentals in Ranchi with doorstep delivery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5">
              <li><Link to="/bikes" className="text-sm hover:text-snap-yellow transition-colors">Browse Bikes</Link></li>
              <li><Link to="/booking/track" className="text-sm hover:text-snap-yellow transition-colors">Track Booking</Link></li>
              <li><Link to="/verify" className="text-sm hover:text-snap-yellow transition-colors">Customer Login</Link></li>
              <li><Link to="/staff/login" className="text-sm hover:text-snap-yellow transition-colors">Staff Login</Link></li>
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Our Locations</h4>
            <ul className="space-y-2.5">
              <li className="text-sm">📍 Lalpur, Ranchi</li>
              <li className="text-sm">📍 Kanke Road, Ranchi</li>
              <li className="text-sm">📍 Railway Station, Ranchi</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2.5">
              <li className="text-sm">📞 +91 98765 43210</li>
              <li className="text-sm">✉️ hello@snaprides.com</li>
              <li className="text-sm">🕐 7:00 AM – 10:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Snap Rides. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-600">Built with ⚡ for Ranchi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
