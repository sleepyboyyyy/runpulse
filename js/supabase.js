/**
 * RunPulse — Supabase Client & Data Access Layer
 * Centralizes all database operations with graceful error handling.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[RunPulse] Missing Supabase credentials. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  );
}

/** Supabase client instance */
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

// ═══════════════════════════════════════════════════════════════════════
// RUNS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch runs for a user with optional filters.
 * @param {string} userId - User UUID.
 * @param {Object} [filters={}] - Optional filters.
 * @param {string} [filters.startDate] - ISO date string for range start.
 * @param {string} [filters.endDate] - ISO date string for range end.
 * @param {number} [filters.limit] - Max rows to return.
 * @param {number} [filters.offset] - Row offset for pagination.
 * @param {string} [filters.orderBy] - Column to order by (default: 'started_at').
 * @param {boolean} [filters.ascending] - Sort ascending (default: false).
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getRuns(userId, filters = {}) {
  try {
    const {
      startDate,
      endDate,
      limit = 50,
      offset = 0,
      orderBy = 'started_at',
      ascending = false,
    } = filters;

    let query = supabase
      .from('runs')
      .select('*')
      .eq('user_id', userId)
      .order(orderBy, { ascending })
      .range(offset, offset + limit - 1);

    if (startDate) {
      query = query.gte('started_at', startDate);
    }
    if (endDate) {
      query = query.lte('started_at', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getRuns error:', error);
    return { data: null, error };
  }
}

/**
 * Fetch a single run by ID, including HR samples.
 * @param {string} id - Run UUID.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function getRunById(id) {
  try {
    const { data, error } = await supabase
      .from('runs')
      .select('*, hr_samples(*)')
      .eq('id', id)
      .single();

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getRunById error:', error);
    return { data: null, error };
  }
}

/**
 * Insert a new run record.
 * @param {Object} data - Run data to insert.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function insertRun(data) {
  try {
    const { data: result, error } = await supabase
      .from('runs')
      .insert(data)
      .select()
      .single();

    return { data: result, error };
  } catch (error) {
    console.error('[RunPulse] insertRun error:', error);
    return { data: null, error };
  }
}

/**
 * Update an existing run by ID.
 * @param {string} id - Run UUID.
 * @param {Object} data - Fields to update.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function updateRun(id, data) {
  try {
    const { data: result, error } = await supabase
      .from('runs')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    return { data: result, error };
  } catch (error) {
    console.error('[RunPulse] updateRun error:', error);
    return { data: null, error };
  }
}

/**
 * Delete a run by ID.
 * @param {string} id - Run UUID.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function deleteRun(id) {
  try {
    const { data, error } = await supabase
      .from('runs')
      .delete()
      .eq('id', id)
      .select()
      .single();

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] deleteRun error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// DAILY SUMMARIES
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch daily health summaries for a user within a date range.
 * @param {string} userId - User UUID.
 * @param {string} startDate - ISO date string.
 * @param {string} endDate - ISO date string.
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getDailySummaries(userId, startDate, endDate) {
  try {
    let query = supabase
      .from('daily_summaries')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getDailySummaries error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// SLEEP
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch sleep sessions for a user within a date range.
 * @param {string} userId - User UUID.
 * @param {string} startDate - ISO date string.
 * @param {string} endDate - ISO date string.
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getSleepSessions(userId, startDate, endDate) {
  try {
    let query = supabase
      .from('sleep_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getSleepSessions error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// STRESS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch stress readings for a user within a date range.
 * @param {string} userId - User UUID.
 * @param {string} startDate - ISO date string.
 * @param {string} endDate - ISO date string.
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getStressReadings(userId, startDate, endDate) {
  try {
    let query = supabase
      .from('stress_readings')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true });

    if (startDate) {
      query = query.gte('timestamp', startDate);
    }
    if (endDate) {
      query = query.lte('timestamp', endDate);
    }

    const { data, error } = await query;
    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getStressReadings error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// GOALS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch all goals for a user.
 * @param {string} userId - User UUID.
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getGoals(userId) {
  try {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getGoals error:', error);
    return { data: null, error };
  }
}

/**
 * Insert a new goal.
 * @param {Object} data - Goal data.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function insertGoal(data) {
  try {
    const { data: result, error } = await supabase
      .from('goals')
      .insert(data)
      .select()
      .single();

    return { data: result, error };
  } catch (error) {
    console.error('[RunPulse] insertGoal error:', error);
    return { data: null, error };
  }
}

/**
 * Update an existing goal by ID.
 * @param {string} id - Goal UUID.
 * @param {Object} data - Fields to update.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function updateGoal(id, data) {
  try {
    const { data: result, error } = await supabase
      .from('goals')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    return { data: result, error };
  } catch (error) {
    console.error('[RunPulse] updateGoal error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// PERSONAL RECORDS
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch personal records for a user.
 * @param {string} userId - User UUID.
 * @returns {Promise<{ data: Array|null, error: Error|null }>}
 */
export async function getPersonalRecords(userId) {
  try {
    const { data, error } = await supabase
      .from('personal_records')
      .select('*')
      .eq('user_id', userId)
      .order('achieved_at', { ascending: false });

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getPersonalRecords error:', error);
    return { data: null, error };
  }
}

// ═══════════════════════════════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════════════════════════════

/**
 * Fetch user profile by user ID.
 * @param {string} userId - User UUID.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function getProfile(userId) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    return { data, error };
  } catch (error) {
    console.error('[RunPulse] getProfile error:', error);
    return { data: null, error };
  }
}

/**
 * Update user profile.
 * @param {string} userId - User UUID.
 * @param {Object} data - Profile fields to update.
 * @returns {Promise<{ data: Object|null, error: Error|null }>}
 */
export async function updateProfile(userId, data) {
  try {
    const { data: result, error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', userId)
      .select()
      .single();

    return { data: result, error };
  } catch (error) {
    console.error('[RunPulse] updateProfile error:', error);
    return { data: null, error };
  }
}
