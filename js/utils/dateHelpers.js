/**
 * RunPulse — Date Helper Utilities
 * Functions for date formatting, range generation, and comparison.
 */

/**
 * Format a date according to the specified format.
 * @param {Date|string} date - Date to format.
 * @param {'short'|'long'|'relative'} format - Output format.
 * @returns {string} Formatted date string.
 */
export function formatDate(date, format = 'short') {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  switch (format) {
    case 'short':
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

    case 'long':
      return d.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });

    case 'relative': {
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffSeconds = Math.floor(diffMs / 1000);
      const diffMinutes = Math.floor(diffSeconds / 60);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);
      const diffWeeks = Math.floor(diffDays / 7);
      const diffMonths = Math.floor(diffDays / 30);

      if (diffSeconds < 0) return 'just now';
      if (diffSeconds < 60) return 'just now';
      if (diffMinutes < 60) return `${diffMinutes}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      if (diffWeeks < 4) return `${diffWeeks}w ago`;
      if (diffMonths < 12) return `${diffMonths}mo ago`;
      return formatDate(d, 'short');
    }

    default:
      return d.toLocaleDateString();
  }
}

/**
 * Format a date to "HH:mm" time string.
 * @param {Date|string} date - Date to format.
 * @returns {string} Formatted time string.
 */
export function formatTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Get start and end dates of the week containing the given date.
 * @param {Date|string} date - Reference date.
 * @param {'monday'|'sunday'} weekStart - First day of the week.
 * @returns {{ start: Date, end: Date }}
 */
export function getWeekRange(date, weekStart = 'monday') {
  const d = date instanceof Date ? new Date(date) : new Date(date);
  if (isNaN(d.getTime())) {
    const now = new Date();
    return getWeekRange(now, weekStart);
  }

  const dayOfWeek = d.getDay();
  const startOffset = weekStart === 'monday'
    ? (dayOfWeek === 0 ? 6 : dayOfWeek - 1)
    : dayOfWeek;

  const start = new Date(d);
  start.setDate(d.getDate() - startOffset);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return { start, end };
}

/**
 * Get start and end dates of the month containing the given date.
 * @param {Date|string} date - Reference date.
 * @returns {{ start: Date, end: Date }}
 */
export function getMonthRange(date) {
  const d = date instanceof Date ? new Date(date) : new Date(date);
  if (isNaN(d.getTime())) {
    const now = new Date();
    return getMonthRange(now);
  }

  const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

  return { start, end };
}

/**
 * Get a Date object for N days ago from today.
 * @param {number} n - Number of days.
 * @returns {Date} The date N days in the past.
 */
export function getDaysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Check if a date is today.
 * @param {Date|string} date - Date to check.
 * @returns {boolean}
 */
export function isToday(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

/**
 * Check if a date falls within the current week.
 * @param {Date|string} date - Date to check.
 * @param {'monday'|'sunday'} weekStart - First day of the week.
 * @returns {boolean}
 */
export function isThisWeek(date, weekStart = 'monday') {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return false;
  const { start, end } = getWeekRange(new Date(), weekStart);
  return d >= start && d <= end;
}

/**
 * Check if a date falls within the current month.
 * @param {Date|string} date - Date to check.
 * @returns {boolean}
 */
export function isThisMonth(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return false;
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

/**
 * Get the ISO week number for a date.
 * @param {Date|string} date - Date to get week number for.
 * @returns {number} Week number (1–53).
 */
export function getWeekNumber(date) {
  const d = date instanceof Date ? new Date(date) : new Date(date);
  if (isNaN(d.getTime())) return 0;

  d.setHours(0, 0, 0, 0);
  // Thursday in current week decides the year
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const jan4 = new Date(d.getFullYear(), 0, 4);
  return 1 + Math.round(((d - jan4) / 86400000 - 3 + ((jan4.getDay() + 6) % 7)) / 7);
}

/**
 * Get the day of the week name.
 * @param {Date|string} date - Date to format.
 * @param {string} locale - Locale string (default: 'en-US').
 * @returns {string} Day name (e.g., "Monday").
 */
export function getDayOfWeek(date, locale = 'en-US') {
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale, { weekday: 'long' });
}

/**
 * Generate an array of dates between start and end (inclusive).
 * @param {Date|string} startDate - Start of range.
 * @param {Date|string} endDate - End of range.
 * @returns {Date[]} Array of Date objects for each day in range.
 */
export function generateDateRange(startDate, endDate) {
  const start = startDate instanceof Date ? new Date(startDate) : new Date(startDate);
  const end = endDate instanceof Date ? new Date(endDate) : new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];

  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const dates = [];
  const current = new Date(start);

  while (current <= end) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return dates;
}
