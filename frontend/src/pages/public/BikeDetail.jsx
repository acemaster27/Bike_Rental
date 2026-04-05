import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bikes as bikesApi } from '../../api';
import { useBooking } from '../../context/BookingContext';
import { formatCurrency, DURATION_TYPES, DURATION_PRICE_KEY } from '../../utils';
import Button from '../../components/ui/Button';
import GlassCard from '../../components/ui/GlassCard';
import { PageLoader } from '../../components/ui/Spinner';

export default function BikeDetail() {
  const { bikeId } = useParams();
  const navigate = useNavigate();
  const { searchParams, setSelectedBike } = useBooking();
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDuration, setSelectedDuration] = useState(searchParams.durationType || 'DAY');

  useEffect(() => {
    const fetchBike = async () => {
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);
        const data = await bikesApi.getAvailable({
          startTime: searchParams.startTime || tomorrow.toISOString(),
          durationType: selectedDuration,
        });
        const found = data.bikes?.find(b => b.id === bikeId);
        setBike(found || null);
      } catch {
        setBike(null);
      } finally {
        setLoading(false);
      }
    };
    fetchBike();
  }, [bikeId]);

  if (loading) return <PageLoader />;
  if (!bike) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
      <div className="text-6xl mb-4">🚫</div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Bike Not Found</h2>
      <p className="text-gray-500 mb-6">This bike may not be available for your selected dates.</p>
      <Button onClick={() => navigate('/bikes')}>Browse Other Bikes</Button>
    </div>
  );

  const priceKey = DURATION_PRICE_KEY[selectedDuration];
  const price = bike[priceKey];

  const handleBook = () => {
    setSelectedBike(bike);
    navigate(`/book/${bike.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-snap-yellow transition-colors mb-6">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 aspect-[4/3]">
          {bike.imageUrl ? (
            <img src={bike.imageUrl} alt={bike.name} className="w-full h-full object-cover" />
          ) : (
            <div className="flex items-center justify-center h-full">
              <svg className="w-32 h-32 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4z" />
              </svg>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">{bike.name}</h1>
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-6">{bike.model}</p>

          {/* Duration Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Select Duration</label>
            <div className="grid grid-cols-4 gap-2">
              {DURATION_TYPES.map(d => (
                <button
                  key={d.value}
                  onClick={() => setSelectedDuration(d.value)}
                  className={`px-3 py-3 rounded-xl text-sm font-medium text-center transition-all ${
                    selectedDuration === d.value
                      ? 'bg-snap-yellow text-gray-900 shadow-lg shadow-snap-yellow/20'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="font-bold">{d.short}</div>
                  <div className="text-xs mt-0.5 opacity-70">{formatCurrency(bike[DURATION_PRICE_KEY[d.value]])}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Price Card */}
          <GlassCard hover={false} className="mb-6 bg-snap-yellow/5 dark:bg-snap-yellow/5 border-snap-yellow/20">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Rental Price</p>
                <p className="text-4xl font-bold text-gray-900 dark:text-white">{formatCurrency(price)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Caution Deposit</p>
                <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">{formatCurrency(bike.cautionDeposit)}</p>
              </div>
            </div>
          </GlassCard>

          {/* Registration */}
          <div className="flex items-center gap-4 mb-8 text-sm text-gray-500 dark:text-gray-400">
            <span className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg font-mono">{bike.registrationNumber}</span>
          </div>

          <Button size="xl" className="w-full animate-pulse-glow" onClick={handleBook}>
            Book This Bike →
          </Button>
        </div>
      </div>
    </div>
  );
}
