import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../../context/BookingContext';
import { LOCATIONS, DURATION_TYPES, getMinDateTime } from '../../utils';
import Button from '../ui/Button';

export default function SearchBar({ layout = 'horizontal', className = '' }) {
  const navigate = useNavigate();
  const { searchParams, updateSearch } = useBooking();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/bikes');
  };

  const isHorizontal = layout === 'horizontal';

  return (
    <form
      onSubmit={handleSearch}
      className={`
        ${isHorizontal
          ? 'flex flex-col lg:flex-row items-end gap-3 lg:gap-2'
          : 'flex flex-col gap-4'
        }
        ${className}
      `}
    >
      {/* Location */}
      <div className={`${isHorizontal ? 'flex-1 w-full lg:w-auto' : 'w-full'}`}>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
          Pickup Location
        </label>
        <select
          value={searchParams.location}
          onChange={(e) => updateSearch({ location: e.target.value })}
          className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all appearance-none"
        >
          {LOCATIONS.map(loc => (
            <option key={loc.id} value={loc.id}>{loc.name}</option>
          ))}
        </select>
      </div>

      {/* Duration Type */}
      <div className={`${isHorizontal ? 'flex-1 w-full lg:w-auto' : 'w-full'}`}>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
          Duration
        </label>
        <select
          value={searchParams.durationType}
          onChange={(e) => updateSearch({ durationType: e.target.value })}
          className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all appearance-none"
        >
          {DURATION_TYPES.map(d => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </div>

      {/* Start Time */}
      <div className={`${isHorizontal ? 'flex-1 w-full lg:w-auto' : 'w-full'}`}>
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5">
          Start Time
        </label>
        <input
          type="datetime-local"
          value={searchParams.startTime}
          min={getMinDateTime()}
          onChange={(e) => updateSearch({ startTime: e.target.value })}
          className="w-full px-4 py-3 rounded-xl text-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-snap-yellow/50 focus:border-snap-yellow transition-all"
          required
        />
      </div>

      {/* Search Button */}
      <div className={`${isHorizontal ? 'w-full lg:w-auto' : 'w-full'}`}>
        <Button type="submit" size="lg" className={`w-full ${isHorizontal ? 'lg:w-auto lg:px-8' : ''}`}>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Find Bikes
        </Button>
      </div>
    </form>
  );
}
