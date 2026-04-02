/**
 * Date helper utilities for booking duration calculations.
 */

const DURATION_HOURS = {
  EIGHT_HOURS: 8,
  DAY: 24,
  WEEK: 24 * 7,
  MONTH: 24 * 30,
};

/**
 * Calculate the end time given a start time and duration type.
 */
export function calculateEndTime(startTime, durationType) {
  const hours = DURATION_HOURS[durationType];
  if (!hours) throw new Error(`Invalid duration type: ${durationType}`);

  const endTime = new Date(startTime);
  endTime.setHours(endTime.getHours() + hours);
  return endTime;
}

/**
 * Calculate late hours between expected and actual end times.
 * Returns 0 if returned on time or early.
 */
export function calculateLateHours(expectedEnd, actualEnd) {
  const diff = actualEnd.getTime() - expectedEnd.getTime();
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60)); // Round up to nearest hour
}

/**
 * Get the rental price from a bike based on duration type.
 */
export function getRentalPrice(bike, durationType) {
  const priceMap = {
    EIGHT_HOURS: bike.price8hrs,
    DAY: bike.priceDay,
    WEEK: bike.priceWeek,
    MONTH: bike.priceMonth,
  };
  return priceMap[durationType];
}

/**
 * Get duration label for display purposes.
 */
export function getDurationLabel(durationType) {
  const labels = {
    EIGHT_HOURS: '8 Hours',
    DAY: '1 Day',
    WEEK: '1 Week',
    MONTH: '1 Month',
  };
  return labels[durationType] || durationType;
}
