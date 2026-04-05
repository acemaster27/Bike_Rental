import { createContext, useContext, useState, useCallback } from 'react';

const BookingContext = createContext();

const DEFAULT_SEARCH = {
  location: 'lalpur',
  startTime: '',
  endTime: '',
  durationType: 'DAY',
};

export function BookingProvider({ children }) {
  const [searchParams, setSearchParams] = useState(DEFAULT_SEARCH);
  const [selectedBike, setSelectedBike] = useState(null);
  const [addons, setAddons] = useState({ helmets: 0 });
  const [bookingResult, setBookingResult] = useState(null);

  const updateSearch = useCallback((updates) => {
    setSearchParams(prev => ({ ...prev, ...updates }));
  }, []);

  const resetSearch = useCallback(() => {
    setSearchParams(DEFAULT_SEARCH);
  }, []);

  const resetBooking = useCallback(() => {
    setSelectedBike(null);
    setAddons({ helmets: 0 });
    setBookingResult(null);
  }, []);

  return (
    <BookingContext.Provider value={{
      searchParams, updateSearch, resetSearch,
      selectedBike, setSelectedBike,
      addons, setAddons,
      bookingResult, setBookingResult,
      resetBooking,
    }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used within BookingProvider');
  return ctx;
}
