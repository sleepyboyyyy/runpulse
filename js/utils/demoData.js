/**
 * demoData.js — Realistic demo data for RunPulse dashboard
 * All dates are relative to "now" so the dashboard always looks current.
 */

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursAgo(n) {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d.toISOString();
}

function todayAt(hour, min = 0) {
  const d = new Date();
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
}

// ─── RUNS (15+ over past 30 days) ─────────────────────────────
export const demoRuns = [
  {
    id: 'run-001',
    started_at: daysAgo(0),
    distance_m: 5230,
    duration_s: 1620,
    avg_heart_rate: 148,
    avg_pace_s_per_km: 310,
    calories: 410,
    exercise_type: 'easy_run',
    feeling: 4,
    notes: 'Morning jog around the park. Felt great!',
  },
  {
    id: 'run-002',
    started_at: daysAgo(1),
    distance_m: 10120,
    duration_s: 3180,
    avg_heart_rate: 155,
    avg_pace_s_per_km: 314,
    calories: 780,
    exercise_type: 'long_run',
    feeling: 3,
    notes: 'Long run, felt heavy in the second half.',
  },
  {
    id: 'run-003',
    started_at: daysAgo(2),
    distance_m: 6450,
    duration_s: 1740,
    avg_heart_rate: 162,
    avg_pace_s_per_km: 270,
    calories: 530,
    exercise_type: 'tempo',
    feeling: 5,
    notes: 'Tempo session — PB pace! 🔥',
  },
  {
    id: 'run-004',
    started_at: daysAgo(4),
    distance_m: 8310,
    duration_s: 2640,
    avg_heart_rate: 152,
    avg_pace_s_per_km: 318,
    calories: 650,
    exercise_type: 'easy_run',
    feeling: 4,
    notes: 'Nice easy effort along the river trail.',
  },
  {
    id: 'run-005',
    started_at: daysAgo(5),
    distance_m: 4800,
    duration_s: 1200,
    avg_heart_rate: 170,
    avg_pace_s_per_km: 250,
    calories: 420,
    exercise_type: 'interval',
    feeling: 3,
    notes: '6×800m repeats. Tough but satisfying.',
  },
  {
    id: 'run-006',
    started_at: daysAgo(6),
    distance_m: 3200,
    duration_s: 1080,
    avg_heart_rate: 135,
    avg_pace_s_per_km: 338,
    calories: 240,
    exercise_type: 'recovery',
    feeling: 4,
    notes: 'Easy recovery shake-out.',
  },
  {
    id: 'run-007',
    started_at: daysAgo(8),
    distance_m: 12050,
    duration_s: 3780,
    avg_heart_rate: 150,
    avg_pace_s_per_km: 314,
    calories: 920,
    exercise_type: 'long_run',
    feeling: 4,
    notes: 'Sunday long run — explored new route.',
  },
  {
    id: 'run-008',
    started_at: daysAgo(9),
    distance_m: 5800,
    duration_s: 1680,
    avg_heart_rate: 158,
    avg_pace_s_per_km: 290,
    calories: 470,
    exercise_type: 'fartlek',
    feeling: 5,
    notes: 'Fartlek in the hills. Loved it.',
  },
  {
    id: 'run-009',
    started_at: daysAgo(11),
    distance_m: 7200,
    duration_s: 2280,
    avg_heart_rate: 146,
    avg_pace_s_per_km: 317,
    calories: 560,
    exercise_type: 'easy_run',
    feeling: 3,
    notes: 'Slightly tired but finished strong.',
  },
  {
    id: 'run-010',
    started_at: daysAgo(13),
    distance_m: 5000,
    duration_s: 1320,
    avg_heart_rate: 168,
    avg_pace_s_per_km: 264,
    calories: 440,
    exercise_type: 'tempo',
    feeling: 4,
    notes: 'Threshold work — held sub-4:30 pace.',
  },
  {
    id: 'run-011',
    started_at: daysAgo(15),
    distance_m: 15200,
    duration_s: 4860,
    avg_heart_rate: 148,
    avg_pace_s_per_km: 320,
    calories: 1150,
    exercise_type: 'long_run',
    feeling: 3,
    notes: 'Biggest run of the month. Tough last 3km.',
  },
  {
    id: 'run-012',
    started_at: daysAgo(17),
    distance_m: 6100,
    duration_s: 1860,
    avg_heart_rate: 142,
    avg_pace_s_per_km: 305,
    calories: 480,
    exercise_type: 'easy_run',
    feeling: 4,
    notes: 'Sunset run, beautiful weather.',
  },
  {
    id: 'run-013',
    started_at: daysAgo(20),
    distance_m: 4200,
    duration_s: 1080,
    avg_heart_rate: 172,
    avg_pace_s_per_km: 257,
    calories: 390,
    exercise_type: 'interval',
    feeling: 2,
    notes: 'Struggled today. Legs felt heavy.',
  },
  {
    id: 'run-014',
    started_at: daysAgo(22),
    distance_m: 8800,
    duration_s: 2760,
    avg_heart_rate: 151,
    avg_pace_s_per_km: 314,
    calories: 680,
    exercise_type: 'trail',
    feeling: 5,
    notes: 'Trail run through the forest! Amazing views.',
  },
  {
    id: 'run-015',
    started_at: daysAgo(25),
    distance_m: 5500,
    duration_s: 1620,
    avg_heart_rate: 145,
    avg_pace_s_per_km: 295,
    calories: 430,
    exercise_type: 'easy_run',
    feeling: 4,
    notes: 'Morning run before work.',
  },
  {
    id: 'run-016',
    started_at: daysAgo(28),
    distance_m: 21100,
    duration_s: 6600,
    avg_heart_rate: 158,
    avg_pace_s_per_km: 313,
    calories: 1640,
    exercise_type: 'race',
    feeling: 5,
    notes: 'Half marathon PB! 1:49:50 🏆',
  },
];

// ─── SLEEP DATA (14 days) ─────────────────────────────────────
export const demoSleep = Array.from({ length: 14 }, (_, i) => ({
  id: `sleep-${String(i + 1).padStart(3, '0')}`,
  date: daysAgo(i).split('T')[0],
  total_sleep_min: 360 + Math.round(Math.random() * 120),
  deep_sleep_min: 50 + Math.round(Math.random() * 40),
  rem_sleep_min: 70 + Math.round(Math.random() * 40),
  light_sleep_min: 180 + Math.round(Math.random() * 60),
  awake_min: 10 + Math.round(Math.random() * 20),
  sleep_score: 60 + Math.round(Math.random() * 35),
  bed_time: (() => {
    const d = new Date(daysAgo(i));
    d.setHours(22 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
    return d.toISOString();
  })(),
  wake_time: (() => {
    const d = new Date(daysAgo(i));
    d.setDate(d.getDate() + 1);
    d.setHours(5 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));
    return d.toISOString();
  })(),
}));

// ─── STRESS (14 days) ─────────────────────────────────────────
export const demoStress = Array.from({ length: 14 }, (_, i) => ({
  id: `stress-${String(i + 1).padStart(3, '0')}`,
  date: daysAgo(i).split('T')[0],
  avg_stress: Math.round(25 + Math.random() * 45),
  max_stress: Math.round(50 + Math.random() * 45),
  low_pct: Math.round(30 + Math.random() * 30),
  moderate_pct: Math.round(20 + Math.random() * 25),
  high_pct: Math.round(5 + Math.random() * 15),
  very_high_pct: Math.round(Math.random() * 8),
}));

// ─── DAILY SUMMARIES (14 days) ────────────────────────────────
export const demoDailySummaries = Array.from({ length: 14 }, (_, i) => ({
  id: `daily-${String(i + 1).padStart(3, '0')}`,
  date: daysAgo(i).split('T')[0],
  steps: 5000 + Math.round(Math.random() * 10000),
  calories_total: 1800 + Math.round(Math.random() * 800),
  calories_active: 200 + Math.round(Math.random() * 500),
  active_minutes: 20 + Math.round(Math.random() * 80),
  resting_heart_rate: 54 + Math.round(Math.random() * 10),
  floors_climbed: Math.round(Math.random() * 20),
}));

// ─── GOALS ────────────────────────────────────────────────────
export const demoGoals = {
  weekly_distance_km: 40,
  weekly_runs: 5,
  monthly_distance_km: 160,
  daily_steps: 10000,
  daily_active_minutes: 60,
};

// ─── ACHIEVEMENTS / BADGES ───────────────────────────────────
export const demoAchievements = [
  { emoji: '🏃', name: 'First Run', description: 'Complete your first run', unlocked: true, unlockedAt: daysAgo(28) },
  { emoji: '🔥', name: '7-Day Streak', description: 'Run 7 days in a row', unlocked: true, unlockedAt: daysAgo(10) },
  { emoji: '🏆', name: 'Half Marathon', description: 'Complete a half marathon', unlocked: true, unlockedAt: daysAgo(28) },
  { emoji: '⚡', name: 'Speed Demon', description: 'Run a sub-4:30/km pace', unlocked: true, unlockedAt: daysAgo(13) },
  { emoji: '🌙', name: 'Night Owl', description: 'Complete a run after 9 PM', unlocked: false },
  { emoji: '⛰️', name: 'Trail Blazer', description: 'Complete 10 trail runs', unlocked: false },
  { emoji: '💯', name: 'Century Club', description: 'Log 100 total km', unlocked: true, unlockedAt: daysAgo(15) },
  { emoji: '🧊', name: 'Ice Cold', description: 'Run in sub-5°C weather', unlocked: false },
];

// ─── USER PROFILE ─────────────────────────────────────────────
export const demoUser = {
  name: 'Alex',
  email: 'alex@runpulse.app',
  avatar_initials: 'A',
  joined_at: daysAgo(90),
};

/**
 * Helpers
 */

/** Get runs from the last N days */
export function getRunsInRange(days) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return demoRuns.filter(r => new Date(r.started_at) >= cutoff);
}

/** Get today's daily summary */
export function getTodaySummary() {
  const today = new Date().toISOString().split('T')[0];
  return demoDailySummaries.find(d => d.date === today) || demoDailySummaries[0];
}

/** Get latest sleep entry */
export function getLatestSleep() {
  return demoSleep[0];
}

/** Get latest stress entry */
export function getLatestStress() {
  return demoStress[0];
}

/** Calculate weekly distance in km */
export function getWeeklyDistanceKm() {
  const weekRuns = getRunsInRange(7);
  return weekRuns.reduce((sum, r) => sum + (r.distance_m || 0), 0) / 1000;
}

/** Calculate last week's average pace */
export function getWeeklyAvgPace() {
  const weekRuns = getRunsInRange(7);
  if (weekRuns.length === 0) return 0;
  return Math.round(weekRuns.reduce((sum, r) => sum + (r.avg_pace_s_per_km || 0), 0) / weekRuns.length);
}

/** Calculate previous week's average pace (for trend) */
export function getPrevWeekAvgPace() {
  const cutoffStart = new Date();
  cutoffStart.setDate(cutoffStart.getDate() - 14);
  const cutoffEnd = new Date();
  cutoffEnd.setDate(cutoffEnd.getDate() - 7);
  const runs = demoRuns.filter(r => {
    const d = new Date(r.started_at);
    return d >= cutoffStart && d < cutoffEnd;
  });
  if (runs.length === 0) return 0;
  return Math.round(runs.reduce((sum, r) => sum + (r.avg_pace_s_per_km || 0), 0) / runs.length);
}

/** Calculate consecutive run days (streak) */
export function getStreak() {
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 60; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toISOString().split('T')[0];
    const hasRun = demoRuns.some(r => r.started_at.split('T')[0] === dateStr);
    if (hasRun) {
      streak++;
    } else if (i === 0) {
      // Today might not have a run yet, skip
      continue;
    } else {
      break;
    }
  }
  return streak;
}

/** Get daily distances for the last 7 days (for chart) */
export function getWeeklyChartData() {
  const labels = [];
  const data = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    labels.push(dayNames[d.getDay()]);

    const dayRuns = demoRuns.filter(r => r.started_at.split('T')[0] === dateStr);
    const totalKm = dayRuns.reduce((sum, r) => sum + (r.distance_m || 0), 0) / 1000;
    data.push(parseFloat(totalKm.toFixed(2)));
  }

  return { labels, data };
}
