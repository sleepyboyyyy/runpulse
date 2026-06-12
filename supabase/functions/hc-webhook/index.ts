import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-api-key, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Verify API key
    const apiKey = req.headers.get('x-api-key');
    const expectedKey = Deno.env.get('HC_WEBHOOK_SECRET');

    if (!apiKey || apiKey !== expectedKey) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse payload from HC Webhook app
    const payload = await req.json();

    // Initialize Supabase admin client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get user ID (HC Webhook sends it in the header or we use a default for single-user)
    const userId = req.headers.get('x-user-id') || Deno.env.get('DEFAULT_USER_ID');

    if (!userId) {
      return new Response(JSON.stringify({ error: 'User ID required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const results = {
      runs: 0,
      heartRateSamples: 0,
      sleepSessions: 0,
      stressReadings: 0,
      dailySummaries: 0,
      errors: [],
    };

    // Process exercise/activity data
    if (payload.exercises || payload.exercise_sessions) {
      const exercises = payload.exercises || payload.exercise_sessions || [];
      for (const exercise of exercises) {
        try {
          const distanceM = exercise.distance_m || exercise.distance || 0;
          const durationS = exercise.duration_s || exercise.duration ||
            Math.round((new Date(exercise.end_time) - new Date(exercise.start_time)) / 1000);

          const avgPace = distanceM > 0 ? (durationS / (distanceM / 1000)) : null;

          const runData = {
            user_id: userId,
            started_at: exercise.start_time || exercise.startTime,
            ended_at: exercise.end_time || exercise.endTime,
            distance_m: distanceM,
            duration_s: durationS,
            avg_heart_rate: exercise.avg_heart_rate || exercise.heartRate?.avg || null,
            max_heart_rate: exercise.max_heart_rate || exercise.heartRate?.max || null,
            min_heart_rate: exercise.min_heart_rate || exercise.heartRate?.min || null,
            calories: exercise.calories || exercise.energy_burned || null,
            avg_pace_s_per_km: avgPace,
            elevation_gain_m: exercise.elevation_gain || null,
            exercise_type: mapExerciseType(exercise.type || exercise.exercise_type),
            source: 'hc_webhook',
            external_id: exercise.id || `${exercise.start_time}_exercise`,
            raw_data: exercise,
          };

          const { data, error } = await supabase
            .from('runs')
            .upsert(runData, { onConflict: 'external_id', ignoreDuplicates: true })
            .select()
            .single();

          if (error && !error.message.includes('duplicate')) {
            results.errors.push(`Run insert error: ${error.message}`);
          } else {
            results.runs++;
          }

          // Insert heart rate samples if available
          if (data && exercise.heart_rate_samples) {
            const samples = exercise.heart_rate_samples.map((s) => ({
              run_id: data.id,
              timestamp: s.timestamp || s.time,
              bpm: s.bpm || s.value || s.heart_rate,
            }));

            if (samples.length > 0) {
              const { error: hrError } = await supabase
                .from('heart_rate_samples')
                .insert(samples);

              if (!hrError) {
                results.heartRateSamples += samples.length;
              }
            }
          }
        } catch (e) {
          results.errors.push(`Exercise processing error: ${e.message}`);
        }
      }
    }

    // Process sleep data
    if (payload.sleep || payload.sleep_sessions) {
      const sleepData = payload.sleep || payload.sleep_sessions || [];
      for (const session of sleepData) {
        try {
          const { error } = await supabase.from('sleep_sessions').upsert({
            user_id: userId,
            started_at: session.start_time || session.startTime,
            ended_at: session.end_time || session.endTime,
            duration_s: session.duration_s || session.duration ||
              Math.round((new Date(session.end_time) - new Date(session.start_time)) / 1000),
            deep_sleep_s: session.deep_sleep_s || session.stages?.deep || null,
            light_sleep_s: session.light_sleep_s || session.stages?.light || null,
            rem_sleep_s: session.rem_sleep_s || session.stages?.rem || null,
            awake_s: session.awake_s || session.stages?.awake || null,
            sleep_score: session.sleep_score || session.score || null,
            source: 'hc_webhook',
          }, { onConflict: 'user_id,started_at', ignoreDuplicates: true });

          if (!error) results.sleepSessions++;
          else if (!error.message.includes('duplicate')) {
            results.errors.push(`Sleep insert error: ${error.message}`);
          }
        } catch (e) {
          results.errors.push(`Sleep processing error: ${e.message}`);
        }
      }
    }

    // Process heart rate / HRV / stress data
    if (payload.heart_rate_variability || payload.hrv || payload.stress) {
      const readings = payload.heart_rate_variability || payload.hrv || payload.stress || [];
      for (const reading of Array.isArray(readings) ? readings : [readings]) {
        try {
          const { error } = await supabase.from('stress_readings').upsert({
            user_id: userId,
            timestamp: reading.timestamp || reading.time,
            stress_level: reading.stress_level || reading.stress || null,
            hrv_rmssd: reading.hrv_rmssd || reading.rmssd || reading.value || null,
            source: 'hc_webhook',
          }, { onConflict: 'user_id,timestamp', ignoreDuplicates: true });

          if (!error) results.stressReadings++;
        } catch (e) {
          results.errors.push(`Stress processing error: ${e.message}`);
        }
      }
    }

    // Process daily summary data
    if (payload.daily || payload.daily_summary) {
      const dailyData = payload.daily || payload.daily_summary;
      const daily = Array.isArray(dailyData) ? dailyData : [dailyData];
      for (const day of daily) {
        try {
          const { error } = await supabase.from('daily_summaries').upsert({
            user_id: userId,
            date: day.date || new Date(day.timestamp).toISOString().split('T')[0],
            steps: day.steps || null,
            total_distance_m: day.distance_m || day.distance || null,
            total_calories: day.calories || day.energy || null,
            active_minutes: day.active_minutes || day.active_duration_min || null,
            resting_heart_rate: day.resting_heart_rate || day.resting_hr || null,
            source: 'hc_webhook',
          }, { onConflict: 'user_id,date', ignoreDuplicates: true });

          if (!error) results.dailySummaries++;
        } catch (e) {
          results.errors.push(`Daily summary error: ${e.message}`);
        }
      }
    }

    // Check for new personal records after processing
    if (results.runs > 0) {
      await checkPersonalRecords(supabase, userId);
    }

    return new Response(JSON.stringify({
      success: true,
      processed: results,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({
      error: 'Internal server error',
      message: error.message,
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

/**
 * Map HC Webhook exercise types to our schema
 */
function mapExerciseType(type) {
  const typeStr = (type || '').toLowerCase();
  if (typeStr.includes('running') || typeStr.includes('run') || typeStr.includes('jogging')) {
    return 'running';
  }
  if (typeStr.includes('interval') || typeStr.includes('hiit')) return 'interval';
  if (typeStr.includes('tempo')) return 'tempo';
  if (typeStr.includes('long')) return 'long_run';
  if (typeStr.includes('recovery') || typeStr.includes('cool')) return 'recovery';
  if (typeStr.includes('easy') || typeStr.includes('walk')) return 'easy_run';
  return 'running';
}

/**
 * Check and update personal records after new runs
 */
async function checkPersonalRecords(supabase, userId) {
  try {
    const { data: runs } = await supabase
      .from('runs')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (!runs || runs.length === 0) return;

    const records = [];

    // Longest single run
    const longestRun = runs.reduce((max, r) =>
      (r.distance_m || 0) > (max.distance_m || 0) ? r : max, runs[0]);
    if (longestRun.distance_m > 0) {
      records.push({
        user_id: userId,
        category: 'longest_run',
        value: longestRun.distance_m,
        achieved_at: longestRun.started_at,
        run_id: longestRun.id,
      });
    }

    // Fastest pace (lowest avg_pace_s_per_km) for runs >= 1km
    const qualifyingRuns = runs.filter(r => r.distance_m >= 1000 && r.avg_pace_s_per_km > 0);
    if (qualifyingRuns.length > 0) {
      const fastest1km = qualifyingRuns.reduce((min, r) =>
        r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min, qualifyingRuns[0]);
      records.push({
        user_id: userId,
        category: 'fastest_1km',
        value: fastest1km.avg_pace_s_per_km,
        achieved_at: fastest1km.started_at,
        run_id: fastest1km.id,
      });
    }

    // Fastest 5km
    const runs5k = qualifyingRuns.filter(r => r.distance_m >= 5000);
    if (runs5k.length > 0) {
      const fastest5k = runs5k.reduce((min, r) =>
        r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min, runs5k[0]);
      records.push({
        user_id: userId,
        category: 'fastest_5km',
        value: fastest5k.avg_pace_s_per_km,
        achieved_at: fastest5k.started_at,
        run_id: fastest5k.id,
      });
    }

    // Fastest 10km
    const runs10k = qualifyingRuns.filter(r => r.distance_m >= 10000);
    if (runs10k.length > 0) {
      const fastest10k = runs10k.reduce((min, r) =>
        r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min, runs10k[0]);
      records.push({
        user_id: userId,
        category: 'fastest_10km',
        value: fastest10k.avg_pace_s_per_km,
        achieved_at: fastest10k.started_at,
        run_id: fastest10k.id,
      });
    }

    // Upsert all records
    for (const record of records) {
      const { data: existing } = await supabase
        .from('personal_records')
        .select('*')
        .eq('user_id', userId)
        .eq('category', record.category)
        .single();

      if (!existing || record.value > existing.value ||
          (record.category.startsWith('fastest') && record.value < existing.value)) {
        await supabase.from('personal_records').upsert({
          ...record,
          id: existing?.id || undefined,
        });
      }
    }
  } catch (e) {
    console.error('PR check error:', e);
  }
}
