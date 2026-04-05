import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../../context/BookingContext';
import BikeCard from '../../components/shared/BikeCard';
import SearchBar from '../../components/shared/SearchBar';
import { bikes as bikesApi } from '../../api';
import { DURATION_TYPES } from '../../utils';
import { PageLoader } from '../../components/ui/Spinner';

export default function BrowseBikes() {
  const [bikesList, setBikesList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const { searchParams, setSelectedBike } = useBooking();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.startTime) {
      fetchBikes();
    }
  }, [searchParams.startTime, searchParams.durationType]);

  const fetchBikes = async () => {
    if (!searchParams.startTime) return;
    setLoading(true);
    setError('');
    try {
      const data = await bikesApi.getAvailable({
        startTime: new Date(searchParams.startTime).toISOString(),
        durationType: searchParams.durationType,
      });
      setBikesList(data.bikes || []);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Failed to fetch bikes');
    } finally {
      setLoading(false);
    }
  };

  const handleBook = (bike) => {
    setSelectedBike(bike);
    navigate(`/book/${bike.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Browse Bikes</h1>
        <p className="text-gray-500 dark:text-gray-400">Find the perfect ride for your trip</p>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-8">
        <SearchBar layout="horizontal" />
      </div>

      {/* Duration pills */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        {DURATION_TYPES.map(d => (
          <button
            key={d.value}
            onClick={() => {}}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              searchParams.durationType === d.value
                ? 'bg-snap-yellow text-gray-900'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {d.label}
          </button>
        ))}
        {hasSearched && (
          <span className="ml-auto text-sm text-gray-400 whitespace-nowrap">
            {bikesList.length} bike{bikesList.length !== 1 ? 's' : ''} found
          </span>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <PageLoader />
      ) : error ? (
        <div className="text-center py-16">
          <p className="text-danger mb-4">{error}</p>
          <button onClick={fetchBikes} className="text-snap-yellow font-medium hover:underline">Try Again</button>
        </div>
      ) : !hasSearched ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Search for available bikes</h3>
          <p className="text-gray-500 dark:text-gray-400">Select your pickup time and duration above to see available bikes</p>
        </div>
      ) : bikesList.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">😔</div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No bikes available</h3>
          <p className="text-gray-500 dark:text-gray-400">Try changing your dates or duration type</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {bikesList.map((bike, i) => (
            <div key={bike.id} className="animate-fade-in-up opacity-0" style={{ animationDelay: `${i * 0.05}s` }}>
              <BikeCard bike={bike} durationType={searchParams.durationType} onBook={handleBook} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
