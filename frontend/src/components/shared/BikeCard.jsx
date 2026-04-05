import { Link } from 'react-router-dom';
import { formatCurrency, DURATION_PRICE_KEY, BIKE_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../ui/Badge';
import Button from '../ui/Button';

export default function BikeCard({ bike, durationType = 'DAY', showStatus = false, onBook }) {
  const priceKey = DURATION_PRICE_KEY[durationType];
  const price = bike[priceKey] || bike.priceDay;

  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-xl hover:shadow-snap-yellow/5 transition-all duration-300 hover:-translate-y-1">
      {/* Image */}
      <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 overflow-hidden">
        {bike.imageUrl ? (
          <img src={bike.imageUrl} alt={bike.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <svg className="w-20 h-20 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm-7 4c0-1.1.45-2.09 1.17-2.83L4.34 7.34A7.97 7.97 0 002 12c0 1.85.63 3.55 1.69 4.9l1.82-1.82A3.98 3.98 0 015 12zm14 0c0 1.1-.45 2.09-1.17 2.83l1.82 1.82A7.97 7.97 0 0022 12c0-1.85-.63-3.55-1.69-4.9l-1.82 1.82c.33.63.51 1.35.51 2.08z" />
            </svg>
          </div>
        )}
        {showStatus && (
          <div className="absolute top-3 right-3">
            <StatusBadge status={bike.status} config={BIKE_STATUS_CONFIG} />
          </div>
        )}
        {/* Price tag */}
        <div className="absolute bottom-3 left-3 bg-snap-yellow text-gray-900 px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          {formatCurrency(price)}
          <span className="text-xs font-normal opacity-70">/{durationType === 'EIGHT_HOURS' ? '8h' : durationType.toLowerCase()}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1 group-hover:text-snap-yellow transition-colors">
          {bike.name}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">{bike.model}</p>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400 dark:text-gray-500">
            Deposit: {formatCurrency(bike.cautionDeposit)}
          </span>
          {onBook ? (
            <Button size="sm" onClick={() => onBook(bike)}>Book Now</Button>
          ) : (
            <Link to={`/bikes/${bike.id}`}>
              <Button size="sm">View Details</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
