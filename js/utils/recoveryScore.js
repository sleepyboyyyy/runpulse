/**
 * RunPulse — Recovery Score Calculator
 * Weighted composite algorithm combining HRV, sleep quality, and resting HR
 * to produce an actionable recovery assessment.
 */

/**
 * @typedef {Object} RecoveryInput
 * @property {number} restingHR - Current resting heart rate (bpm).
 * @property {number} avgRestingHR - User's average resting heart rate (bpm).
 * @property {number} sleepScore - Sleep quality score (0–100).
 * @property {number} sleepDuration - Sleep duration in seconds.
 * @property {number} hrvRmssd - Current HRV RMSSD in milliseconds.
 * @property {number} avgHrv - User's average HRV RMSSD in milliseconds.
 * @property {number} yesterdayDistance - Distance run yesterday in meters.
 */

/**
 * @typedef {Object} RecoveryResult
 * @property {number} score - Recovery score (0–100).
 * @property {'low'|'moderate'|'high'} level - Recovery level category.
 * @property {string} color - CSS color for the level.
 * @property {string} recommendation - Actionable text recommendation.
 * @property {string} suggestedRunType - Suggested type of run.
 */

/**
 * Calculate a comprehensive recovery score from biometric data.
 *
 * Algorithm breakdown:
 * - HRV component (40% weight): Compares current HRV to personal average.
 *   Higher HRV relative to baseline indicates better recovery.
 * - Sleep component (35% weight): Combines sleep quality score and duration.
 *   Optimal sleep is ≥7.5 hours with a high quality score.
 * - Resting HR component (25% weight): Compares current resting HR to baseline.
 *   Lower HR relative to average indicates better recovery.
 *
 * @param {RecoveryInput} input - Biometric input data.
 * @returns {RecoveryResult} Recovery assessment result.
 */
export function calculateRecoveryScore(input = {}) {
  const {
    restingHR = null,
    avgRestingHR = null,
    sleepScore = null,
    sleepDuration = null,
    hrvRmssd = null,
    avgHrv = null,
    yesterdayDistance = null,
  } = input;

  let totalWeight = 0;
  let weightedSum = 0;

  // ── HRV Component (40% weight) ─────────────────────────────────────
  const HRV_WEIGHT = 40;
  if (hrvRmssd != null && isFinite(hrvRmssd) && hrvRmssd > 0) {
    let hrvScore;
    if (avgHrv != null && isFinite(avgHrv) && avgHrv > 0) {
      // Compare to personal baseline
      const ratio = hrvRmssd / avgHrv;
      // ratio of 1.0 = average (score ~60), 1.2+ = great (score ~85+), 0.7 = poor (score ~30)
      hrvScore = Math.min(Math.max((ratio - 0.5) / 0.8 * 100, 0), 100);
    } else {
      // No baseline: use absolute scale (20ms = poor, 50ms = avg, 100ms+ = excellent)
      hrvScore = Math.min(Math.max((hrvRmssd - 10) / 90 * 100, 0), 100);
    }
    weightedSum += hrvScore * HRV_WEIGHT;
    totalWeight += HRV_WEIGHT;
  }

  // ── Sleep Component (35% weight) ───────────────────────────────────
  const SLEEP_WEIGHT = 35;
  if (sleepScore != null && isFinite(sleepScore)) {
    let sleepComponent = Math.min(Math.max(sleepScore, 0), 100);

    // Bonus/penalty from sleep duration (optimal: 7–9 hours)
    if (sleepDuration != null && isFinite(sleepDuration) && sleepDuration > 0) {
      const sleepHours = sleepDuration / 3600;
      let durationFactor;

      if (sleepHours >= 7 && sleepHours <= 9) {
        durationFactor = 1.0; // optimal
      } else if (sleepHours >= 6 && sleepHours < 7) {
        durationFactor = 0.85;
      } else if (sleepHours > 9 && sleepHours <= 10) {
        durationFactor = 0.95;
      } else if (sleepHours < 6) {
        durationFactor = 0.65;
      } else {
        durationFactor = 0.85; // oversleep > 10h
      }

      sleepComponent = sleepComponent * durationFactor;
    }

    weightedSum += sleepComponent * SLEEP_WEIGHT;
    totalWeight += SLEEP_WEIGHT;
  }

  // ── Resting HR Component (25% weight) ──────────────────────────────
  const HR_WEIGHT = 25;
  if (restingHR != null && isFinite(restingHR) && restingHR > 0) {
    let hrScore;
    if (avgRestingHR != null && isFinite(avgRestingHR) && avgRestingHR > 0) {
      // Deviation from personal baseline (lower is better)
      const deviation = (restingHR - avgRestingHR) / avgRestingHR;
      // deviation 0 = average (~65), -0.05 = slightly low (~80), +0.1 = elevated (~40)
      hrScore = Math.min(Math.max(65 - (deviation * 350), 0), 100);
    } else {
      // No baseline: use absolute scale (50bpm = excellent, 60 = good, 75+ = poor)
      hrScore = Math.min(Math.max((85 - restingHR) / 35 * 100, 0), 100);
    }
    weightedSum += hrScore * HR_WEIGHT;
    totalWeight += HR_WEIGHT;
  }

  // ── Compute final score ────────────────────────────────────────────
  let score;
  if (totalWeight === 0) {
    // No valid data — return a neutral result
    score = 50;
  } else {
    score = Math.round(weightedSum / totalWeight);
  }

  // Apply training load modifier (yesterday's distance)
  if (yesterdayDistance != null && isFinite(yesterdayDistance) && yesterdayDistance > 0) {
    const distKm = yesterdayDistance / 1000;
    // Heavy training yesterday reduces recovery: >15km = significant reduction
    if (distKm > 15) {
      score = Math.max(score - 12, 0);
    } else if (distKm > 10) {
      score = Math.max(score - 7, 0);
    } else if (distKm > 5) {
      score = Math.max(score - 3, 0);
    }
  }

  score = Math.min(Math.max(Math.round(score), 0), 100);

  // ── Categorize ─────────────────────────────────────────────────────
  let level, color, recommendation, suggestedRunType;

  if (score >= 70) {
    level = 'high';
    color = '#06D6A0';
    recommendation = 'Your body is well recovered. Great day for a quality workout!';
    suggestedRunType = score >= 85 ? 'Interval / Tempo Run' : 'Moderate-to-Hard Run';
  } else if (score >= 40) {
    level = 'moderate';
    color = '#FFD166';
    recommendation = 'Moderate recovery detected. Listen to your body and keep it moderate.';
    suggestedRunType = 'Easy Run / Base Mileage';
  } else {
    level = 'low';
    color = '#EF476F';
    recommendation = 'Low recovery score. Consider rest or very light activity today.';
    suggestedRunType = 'Rest Day / Light Walk';
  }

  return {
    score,
    level,
    color,
    recommendation,
    suggestedRunType,
  };
}
