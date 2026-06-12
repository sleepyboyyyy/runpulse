/**
 * RunPulse — Calculation Utilities
 * Core mathematical and analytical functions for running metrics.
 */

/**
 * Calculate pace in seconds per kilometer.
 * @param {number} distanceM - Distance in meters.
 * @param {number} durationS - Duration in seconds.
 * @returns {number|null} Seconds per kilometer, or null if inputs are invalid.
 */
export function calculatePace(distanceM, durationS) {
  if (!distanceM || distanceM <= 0 || !durationS || durationS <= 0) return null;
  const distanceKm = distanceM / 1000;
  return durationS / distanceKm;
}

/**
 * Format pace from seconds per km to "M:SS" string.
 * @param {number} secondsPerKm - Pace in seconds per kilometer.
 * @returns {string} Formatted pace string (e.g., "5:30").
 */
export function formatPace(secondsPerKm) {
  if (secondsPerKm == null || !isFinite(secondsPerKm) || secondsPerKm <= 0) return '--:--';
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = Math.round(secondsPerKm % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Format a duration in seconds to human-readable string.
 * @param {number} seconds - Duration in seconds.
 * @returns {string} Formatted string (e.g., "31:02" or "1:05:30").
 */
export function formatDuration(seconds) {
  if (seconds == null || !isFinite(seconds) || seconds < 0) return '0:00';
  const totalSeconds = Math.round(seconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Estimate calories burned during a run.
 * Uses a simplified MET-based formula.
 * @param {number} distanceKm - Distance in kilometers.
 * @param {number} weightKg - Runner's weight in kilograms.
 * @param {number} durationMin - Duration in minutes.
 * @returns {number} Estimated calories burned.
 */
export function calculateCalories(distanceKm, weightKg, durationMin) {
  if (!distanceKm || !weightKg || !durationMin) return 0;
  if (distanceKm <= 0 || weightKg <= 0 || durationMin <= 0) return 0;

  const speedKmh = distanceKm / (durationMin / 60);
  let met;

  if (speedKmh < 6.4) met = 6.0;
  else if (speedKmh < 8.0) met = 8.3;
  else if (speedKmh < 9.7) met = 9.8;
  else if (speedKmh < 11.3) met = 11.0;
  else if (speedKmh < 12.9) met = 11.8;
  else if (speedKmh < 14.5) met = 12.8;
  else if (speedKmh < 16.1) met = 14.5;
  else met = 16.0;

  return Math.round(met * weightKg * (durationMin / 60));
}

/**
 * Determine heart rate zone (1-5) from BPM and max HR.
 * @param {number} bpm - Current heart rate in beats per minute.
 * @param {number} maxHR - Maximum heart rate.
 * @returns {number} Zone number (1–5), or 0 if invalid.
 */
export function getHRZone(bpm, maxHR) {
  if (!bpm || !maxHR || bpm <= 0 || maxHR <= 0) return 0;
  const pct = (bpm / maxHR) * 100;

  if (pct < 60) return 1;
  if (pct < 70) return 2;
  if (pct < 80) return 3;
  if (pct < 90) return 4;
  return 5;
}

/**
 * Calculate heart rate zone distribution from HR samples.
 * @param {Array<{bpm: number}>} samples - Array of HR sample objects.
 * @param {number} maxHR - Maximum heart rate.
 * @returns {{ z1: number, z2: number, z3: number, z4: number, z5: number }} Percentage per zone.
 */
export function getHRZoneDistribution(samples, maxHR) {
  const distribution = { z1: 0, z2: 0, z3: 0, z4: 0, z5: 0 };

  if (!samples || samples.length === 0 || !maxHR || maxHR <= 0) return distribution;

  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let validSamples = 0;

  for (const sample of samples) {
    const zone = getHRZone(sample.bpm ?? sample, maxHR);
    if (zone >= 1 && zone <= 5) {
      counts[zone]++;
      validSamples++;
    }
  }

  if (validSamples === 0) return distribution;

  distribution.z1 = Math.round((counts[1] / validSamples) * 100);
  distribution.z2 = Math.round((counts[2] / validSamples) * 100);
  distribution.z3 = Math.round((counts[3] / validSamples) * 100);
  distribution.z4 = Math.round((counts[4] / validSamples) * 100);
  distribution.z5 = Math.round((counts[5] / validSamples) * 100);

  // Adjust rounding so sum equals 100
  const total = distribution.z1 + distribution.z2 + distribution.z3 + distribution.z4 + distribution.z5;
  if (total !== 100 && validSamples > 0) {
    const diff = 100 - total;
    const maxZone = Object.entries(distribution).sort((a, b) => b[1] - a[1])[0][0];
    distribution[maxZone] += diff;
  }

  return distribution;
}

/**
 * Calculate current streak of consecutive running days.
 * @param {Array<{ date: string }>} runs - Array of run objects with date strings.
 * @returns {number} Number of consecutive running days ending today or yesterday.
 */
export function calculateStreak(runs) {
  if (!runs || runs.length === 0) return 0;

  const runDates = [...new Set(
    runs.map(r => {
      const d = new Date(r.date || r.started_at);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    })
  )].sort().reverse();

  if (runDates.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  // Streak must start from today or yesterday
  if (runDates[0] !== todayStr && runDates[0] !== yesterdayStr) return 0;

  let streak = 1;
  let currentDate = new Date(runDates[0]);

  for (let i = 1; i < runDates.length; i++) {
    const prevDate = new Date(currentDate);
    prevDate.setDate(prevDate.getDate() - 1);
    const prevStr = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}-${String(prevDate.getDate()).padStart(2, '0')}`;

    if (runDates[i] === prevStr) {
      streak++;
      currentDate = prevDate;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Convert meters to kilometers.
 * @param {number} m - Distance in meters.
 * @returns {number} Distance in kilometers.
 */
export function metersToKm(m) {
  if (m == null || !isFinite(m)) return 0;
  return m / 1000;
}

/**
 * Convert kilometers to miles.
 * @param {number} km - Distance in kilometers.
 * @returns {number} Distance in miles.
 */
export function kmToMiles(km) {
  if (km == null || !isFinite(km)) return 0;
  return km * 0.621371;
}

/**
 * Convert miles to kilometers.
 * @param {number} mi - Distance in miles.
 * @returns {number} Distance in kilometers.
 */
export function milesToKm(mi) {
  if (mi == null || !isFinite(mi)) return 0;
  return mi * 1.60934;
}

/**
 * Calculate weekly stats from a set of runs.
 * @param {Array<Object>} runs - Array of run objects.
 * @param {string} weekStart - 'monday' or 'sunday'.
 * @returns {{ totalDistance: number, totalDuration: number, totalCalories: number, runCount: number, avgPace: number|null, longestRun: number }}
 */
export function calculateWeeklyStats(runs, weekStart = 'monday') {
  const stats = {
    totalDistance: 0,
    totalDuration: 0,
    totalCalories: 0,
    runCount: 0,
    avgPace: null,
    longestRun: 0,
  };

  if (!runs || runs.length === 0) return stats;

  const now = new Date();
  const dayOfWeek = now.getDay();
  const startOffset = weekStart === 'monday'
    ? (dayOfWeek === 0 ? 6 : dayOfWeek - 1)
    : dayOfWeek;

  const weekStartDate = new Date(now);
  weekStartDate.setDate(now.getDate() - startOffset);
  weekStartDate.setHours(0, 0, 0, 0);

  const weekEndDate = new Date(weekStartDate);
  weekEndDate.setDate(weekStartDate.getDate() + 7);

  for (const run of runs) {
    const runDate = new Date(run.date || run.started_at);
    if (runDate >= weekStartDate && runDate < weekEndDate) {
      const distance = run.distance_meters || run.distance || 0;
      const duration = run.duration_seconds || run.duration || 0;
      const calories = run.calories || 0;

      stats.totalDistance += distance;
      stats.totalDuration += duration;
      stats.totalCalories += calories;
      stats.runCount++;
      if (distance > stats.longestRun) stats.longestRun = distance;
    }
  }

  if (stats.totalDistance > 0 && stats.totalDuration > 0) {
    stats.avgPace = calculatePace(stats.totalDistance, stats.totalDuration);
  }

  return stats;
}

/**
 * Calculate monthly stats from a set of runs.
 * @param {Array<Object>} runs - Array of run objects.
 * @returns {{ totalDistance: number, totalDuration: number, totalCalories: number, runCount: number, avgPace: number|null, longestRun: number }}
 */
export function calculateMonthlyStats(runs) {
  const stats = {
    totalDistance: 0,
    totalDuration: 0,
    totalCalories: 0,
    runCount: 0,
    avgPace: null,
    longestRun: 0,
  };

  if (!runs || runs.length === 0) return stats;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  for (const run of runs) {
    const runDate = new Date(run.date || run.started_at);
    if (runDate >= monthStart && runDate <= monthEnd) {
      const distance = run.distance_meters || run.distance || 0;
      const duration = run.duration_seconds || run.duration || 0;
      const calories = run.calories || 0;

      stats.totalDistance += distance;
      stats.totalDuration += duration;
      stats.totalCalories += calories;
      stats.runCount++;
      if (distance > stats.longestRun) stats.longestRun = distance;
    }
  }

  if (stats.totalDistance > 0 && stats.totalDuration > 0) {
    stats.avgPace = calculatePace(stats.totalDistance, stats.totalDuration);
  }

  return stats;
}

/**
 * Calculate a recovery score from biometric data.
 * @param {number} restingHR - Current resting heart rate.
 * @param {number} sleepScore - Sleep quality score (0–100).
 * @param {number} hrvRmssd - HRV RMSSD value in ms.
 * @param {number} trainingLoad - Recent training load metric.
 * @returns {number} Recovery score (0–100).
 */
export function getRecoveryScore(restingHR, sleepScore, hrvRmssd, trainingLoad) {
  let score = 50; // baseline

  // HRV contribution (higher is better)
  if (hrvRmssd != null && isFinite(hrvRmssd)) {
    const hrvNorm = Math.min(Math.max(hrvRmssd / 100, 0), 1);
    score += (hrvNorm - 0.5) * 40;
  }

  // Sleep contribution (higher is better)
  if (sleepScore != null && isFinite(sleepScore)) {
    const sleepNorm = Math.min(Math.max(sleepScore / 100, 0), 1);
    score += (sleepNorm - 0.5) * 35;
  }

  // Resting HR contribution (lower is better, assume avg ~60)
  if (restingHR != null && isFinite(restingHR)) {
    const hrDeviation = (60 - restingHR) / 60;
    score += hrDeviation * 25;
  }

  // Training load penalty (higher load = more fatigue)
  if (trainingLoad != null && isFinite(trainingLoad)) {
    const loadPenalty = Math.min(trainingLoad / 200, 1) * 15;
    score -= loadPenalty;
  }

  return Math.round(Math.min(Math.max(score, 0), 100));
}

/**
 * Get stress level category from a stress value.
 * @param {number} stressValue - Stress reading (0–100).
 * @returns {{ level: string, color: string, label: string }}
 */
export function getStressLevel(stressValue) {
  if (stressValue == null || !isFinite(stressValue)) {
    return { level: 'unknown', color: '#6B7280', label: 'Unknown' };
  }

  if (stressValue < 26) {
    return { level: 'low', color: '#06D6A0', label: 'Low' };
  }
  if (stressValue < 51) {
    return { level: 'moderate', color: '#FFD166', label: 'Moderate' };
  }
  if (stressValue < 76) {
    return { level: 'high', color: '#F77F00', label: 'High' };
  }
  return { level: 'very_high', color: '#EF476F', label: 'Very High' };
}
