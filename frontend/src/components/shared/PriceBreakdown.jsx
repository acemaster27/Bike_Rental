import { formatCurrency } from '../../utils';

export default function PriceBreakdown({ items = [], total, className = '' }) {
  return (
    <div className={`rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
      <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white">Price Breakdown</h4>
      </div>
      <div className="p-4 space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className={`${item.muted ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}>
              {item.label}
            </span>
            <span className={`font-medium ${item.highlight ? 'text-snap-yellow' : item.danger ? 'text-danger' : 'text-gray-900 dark:text-white'}`}>
              {item.value}
            </span>
          </div>
        ))}
        {total !== undefined && (
          <>
            <div className="border-t border-dashed border-gray-200 dark:border-gray-700 pt-3 mt-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900 dark:text-white">Total</span>
                <span className="text-xl font-bold text-snap-yellow">{formatCurrency(total)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
