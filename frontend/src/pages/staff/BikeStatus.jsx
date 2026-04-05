import { useState, useEffect } from 'react';
import { employee } from '../../api';
import { BIKE_STATUS_CONFIG } from '../../utils';
import { StatusBadge } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { PageLoader } from '../../components/ui/Spinner';

export default function BikeStatus() {
  const [bikesList, setBikesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState('');

  const fetchBikes = async () => {
    try {
      const data = await employee.getBikes();
      setBikesList(data.bikes || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchBikes(); }, []);

  const handleToggle = async (bikeId, currentStatus) => {
    setActionLoading(bikeId);
    try {
      if (currentStatus === 'AVAILABLE') {
        await employee.markRepair(bikeId);
      } else if (currentStatus === 'REPAIR') {
        await employee.markAvailable(bikeId);
      }
      await fetchBikes();
    } catch {}
    setActionLoading('');
  };

  if (loading) return <PageLoader />;

  const available = bikesList.filter(b => b.status === 'AVAILABLE');
  const out = bikesList.filter(b => b.status === 'OUT');
  const repair = bikesList.filter(b => b.status === 'REPAIR');

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Bike Status</h1>

      {/* Summary */}
      <div className="flex items-center gap-4 mb-6 text-sm">
        <span className="px-3 py-1.5 rounded-full bg-cyan-frost/10 text-cyan-frost font-medium">Available: {available.length}</span>
        <span className="px-3 py-1.5 rounded-full bg-snap-yellow/10 text-snap-yellow font-medium">On Rent: {out.length}</span>
        <span className="px-3 py-1.5 rounded-full bg-danger/10 text-danger font-medium">Repair: {repair.length}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bikesList.map(bike => (
          <div key={bike.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{bike.name}</h3>
                <p className="text-xs text-gray-500">{bike.model} · <span className="font-mono">{bike.registrationNumber}</span></p>
              </div>
              <StatusBadge status={bike.status} config={BIKE_STATUS_CONFIG} />
            </div>

            {bike.bookings?.[0] && bike.status === 'OUT' && (
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 mb-3 text-xs">
                <p className="text-gray-500">Rented by: <span className="text-gray-900 dark:text-white font-medium">{bike.bookings[0].customer?.name}</span></p>
              </div>
            )}

            {(bike.status === 'AVAILABLE' || bike.status === 'REPAIR') && (
              <Button
                variant={bike.status === 'AVAILABLE' ? 'danger' : 'primary'}
                size="sm"
                className="w-full"
                onClick={() => handleToggle(bike.id, bike.status)}
                loading={actionLoading === bike.id}
              >
                {bike.status === 'AVAILABLE' ? '🔧 Mark Repair' : '✅ Mark Available'}
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
