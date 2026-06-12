/**
 * RunPulse — Achievement System
 * Defines unlockable achievements and checks conditions against user data.
 */

import { calculateStreak, calculatePace, metersToKm } from './calculations.js';

/**
 * @typedef {Object} Achievement
 * @property {string} id - Unique identifier.
 * @property {string} name - Display name.
 * @property {string} emoji - Emoji icon.
 * @property {string} description - Achievement description.
 * @property {function(Array<Object>): boolean} condition - Check function that receives runs array.
 */

/** @type {Achievement[]} */
export const achievements = [
  {
    id: 'first_run',
    name: 'First Steps',
    emoji: '🏃',
    description: 'Complete your very first run.',
    condition: (runs) => runs.length >= 1,
  },
  {
    id: 'streak_7',
    name: 'Week Warrior',
    emoji: '🔥',
    description: 'Run every day for 7 days straight.',
    condition: (runs) => calculateStreak(runs) >= 7,
  },
  {
    id: 'streak_30',
    name: 'Monthly Machine',
    emoji: '⚡',
    description: 'Run every day for 30 days straight.',
    condition: (runs) => calculateStreak(runs) >= 30,
  },
  {
    id: 'run_5k',
    name: '5K Finisher',
    emoji: '🏅',
    description: 'Complete a run of 5 km or more.',
    condition: (runs) =>
      runs.some((r) => {
        const dist = r.distance_meters || r.distance || 0;
        return metersToKm(dist) >= 5;
      }),
  },
  {
    id: 'run_10k',
    name: '10K Crusher',
    emoji: '🥇',
    description: 'Complete a run of 10 km or more.',
    condition: (runs) =>
      runs.some((r) => {
        const dist = r.distance_meters || r.distance || 0;
        return metersToKm(dist) >= 10;
      }),
  },
  {
    id: 'club_100km',
    name: '100K Club',
    emoji: '💯',
    description: 'Accumulate 100 km of total running distance.',
    condition: (runs) => {
      const totalMeters = runs.reduce((sum, r) => sum + (r.distance_meters || r.distance || 0), 0);
      return metersToKm(totalMeters) >= 100;
    },
  },
  {
    id: 'sub_6_pace',
    name: 'Speed Demon',
    emoji: '💨',
    description: 'Complete a run with an average pace under 6:00 /km.',
    condition: (runs) =>
      runs.some((r) => {
        const dist = r.distance_meters || r.distance || 0;
        const dur = r.duration_seconds || r.duration || 0;
        const pace = calculatePace(dist, dur);
        return pace !== null && pace < 360; // 6:00 = 360 seconds
      }),
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    emoji: '🦉',
    description: 'Complete a run that starts after 9 PM.',
    condition: (runs) =>
      runs.some((r) => {
        const d = new Date(r.date || r.started_at);
        return d.getHours() >= 21;
      }),
  },
  {
    id: 'early_bird',
    name: 'Early Bird',
    emoji: '🐦',
    description: 'Complete a run that starts before 6 AM.',
    condition: (runs) =>
      runs.some((r) => {
        const d = new Date(r.date || r.started_at);
        return d.getHours() < 6;
      }),
  },
];

/**
 * Check which achievements are newly unlocked.
 * @param {Array<Object>} runs - All user runs.
 * @param {string[]} currentAchievements - Array of already-unlocked achievement IDs.
 * @returns {Achievement[]} Array of newly unlocked Achievement objects.
 */
export function checkAchievements(runs, currentAchievements = []) {
  if (!runs || runs.length === 0) return [];

  const current = new Set(currentAchievements);
  const newlyUnlocked = [];

  for (const achievement of achievements) {
    if (current.has(achievement.id)) continue;

    try {
      if (achievement.condition(runs)) {
        newlyUnlocked.push(achievement);
      }
    } catch {
      // Silently skip achievements that fail to evaluate
    }
  }

  return newlyUnlocked;
}
