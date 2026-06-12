/**
 * RunPulse — Formatter Utilities
 * Human-readable formatting for all metric types displayed in the UI.
 */

/**
 * Format a number with locale-aware separators and decimal places.
 * @param {number} n - Number to format.
 * @param {number} decimals - Number of decimal places (default: 0).
 * @returns {string} Formatted number string.
 */
export function formatNumber(n, decimals = 0) {
  if (n == null || !isFinite(n)) return '0';
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Format distance in meters to human-readable string with units.
 * @param {number} meters - Distance in meters.
 * @param {'km'|'mi'} unit - Display unit (default: 'km').
 * @returns {string} Formatted distance string (e.g., "5.2 km").
 */
export function formatDistance(meters, unit = 'km') {
  if (meters == null || !isFinite(meters) || meters < 0) return `0 ${unit}`;

  if (unit === 'mi') {
    const miles = meters / 1609.344;
    return `${formatNumber(miles, miles >= 10 ? 1 : 2)} mi`;
  }

  const km = meters / 1000;
  return `${formatNumber(km, km >= 10 ? 1 : 2)} km`;
}

/**
 * Format heart rate value.
 * @param {number} bpm - Heart rate in beats per minute.
 * @returns {string} Formatted string (e.g., "145 bpm").
 */
export function formatHeartRate(bpm) {
  if (bpm == null || !isFinite(bpm) || bpm <= 0) return '-- bpm';
  return `${Math.round(bpm)} bpm`;
}

/**
 * Format calorie value.
 * @param {number} kcal - Calories in kcal.
 * @returns {string} Formatted string (e.g., "420 kcal").
 */
export function formatCalories(kcal) {
  if (kcal == null || !isFinite(kcal) || kcal < 0) return '0 kcal';
  return `${formatNumber(Math.round(kcal))} kcal`;
}

/**
 * Format step count with thousands separator.
 * @param {number} steps - Step count.
 * @returns {string} Formatted string (e.g., "8,432").
 */
export function formatSteps(steps) {
  if (steps == null || !isFinite(steps) || steps < 0) return '0';
  return formatNumber(Math.round(steps));
}

/**
 * Format sleep duration from seconds to hours and minutes.
 * @param {number} seconds - Sleep duration in seconds.
 * @returns {string} Formatted string (e.g., "7h 23m").
 */
export function formatSleepDuration(seconds) {
  if (seconds == null || !isFinite(seconds) || seconds <= 0) return '0h 0m';
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

/**
 * Format a percentage value.
 * @param {number} value - Percentage value (0–100).
 * @returns {string} Formatted string (e.g., "72%").
 */
export function formatPercentage(value) {
  if (value == null || !isFinite(value)) return '0%';
  return `${Math.round(value)}%`;
}

/**
 * Format a stress level with emoji indicator.
 * @param {string} level - Stress level: 'low', 'moderate', 'high', 'very_high'.
 * @returns {string} Emoji + label (e.g., "😌 Low").
 */
export function formatStressLevel(level) {
  const mapping = {
    low: '😌 Low',
    moderate: '😐 Moderate',
    high: '😰 High',
    very_high: '🔥 Very High',
  };
  return mapping[level] || '❓ Unknown';
}
