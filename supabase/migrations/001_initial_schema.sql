-- RunPulse Database Schema
-- Migration: 001_initial_schema
-- Run this in your Supabase SQL Editor

-- ============================================
-- 1. PROFILES
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  unit TEXT DEFAULT 'km' CHECK (unit IN ('km', 'mi')),
  week_start TEXT DEFAULT 'monday' CHECK (week_start IN ('monday', 'sunday')),
  max_heart_rate INTEGER,
  birth_year INTEGER,
  weight_kg NUMERIC,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (id = auth.uid());

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'Runner'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 2. RUNS
-- ============================================
CREATE TABLE IF NOT EXISTS runs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  distance_m NUMERIC,
  duration_s INTEGER,
  avg_heart_rate INTEGER,
  max_heart_rate INTEGER,
  min_heart_rate INTEGER,
  calories NUMERIC,
  avg_pace_s_per_km NUMERIC,
  elevation_gain_m NUMERIC,
  exercise_type TEXT DEFAULT 'running' CHECK (exercise_type IN ('easy_run', 'tempo', 'interval', 'long_run', 'recovery', 'running')),
  feeling INTEGER CHECK (feeling >= 1 AND feeling <= 5),
  notes TEXT,
  source TEXT DEFAULT 'manual' CHECK (source IN ('hc_webhook', 'manual', 'csv_import')),
  external_id TEXT,
  raw_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_runs_user_date ON runs(user_id, started_at DESC);
CREATE INDEX idx_runs_external ON runs(external_id) WHERE external_id IS NOT NULL;

ALTER TABLE runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own runs" ON runs FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 3. HEART RATE SAMPLES
-- ============================================
CREATE TABLE IF NOT EXISTS heart_rate_samples (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_id UUID REFERENCES runs(id) ON DELETE CASCADE NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  bpm INTEGER NOT NULL CHECK (bpm > 0 AND bpm < 300)
);

CREATE INDEX idx_hr_samples_run ON heart_rate_samples(run_id, timestamp);

ALTER TABLE heart_rate_samples ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own HR samples" ON heart_rate_samples FOR ALL
  USING (run_id IN (SELECT id FROM runs WHERE user_id = auth.uid()));

-- ============================================
-- 4. DAILY SUMMARIES
-- ============================================
CREATE TABLE IF NOT EXISTS daily_summaries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL,
  steps INTEGER,
  total_distance_m NUMERIC,
  total_calories NUMERIC,
  active_minutes INTEGER,
  resting_heart_rate INTEGER,
  source TEXT DEFAULT 'hc_webhook',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

CREATE INDEX idx_daily_user_date ON daily_summaries(user_id, date DESC);

ALTER TABLE daily_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own daily summaries" ON daily_summaries FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 5. SLEEP SESSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS sleep_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_s INTEGER,
  deep_sleep_s INTEGER,
  light_sleep_s INTEGER,
  rem_sleep_s INTEGER,
  awake_s INTEGER,
  sleep_score INTEGER CHECK (sleep_score >= 0 AND sleep_score <= 100),
  source TEXT DEFAULT 'hc_webhook',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, started_at)
);

CREATE INDEX idx_sleep_user_date ON sleep_sessions(user_id, started_at DESC);

ALTER TABLE sleep_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own sleep sessions" ON sleep_sessions FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 6. STRESS READINGS
-- ============================================
CREATE TABLE IF NOT EXISTS stress_readings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  stress_level INTEGER CHECK (stress_level >= 1 AND stress_level <= 100),
  hrv_rmssd NUMERIC,
  source TEXT DEFAULT 'hc_webhook',
  UNIQUE(user_id, timestamp)
);

CREATE INDEX idx_stress_user_time ON stress_readings(user_id, timestamp DESC);

ALTER TABLE stress_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own stress readings" ON stress_readings FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 7. GOALS
-- ============================================
CREATE TABLE IF NOT EXISTS goals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('weekly_distance', 'weekly_runs', 'pace_target')),
  target NUMERIC NOT NULL,
  unit TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_goals_user ON goals(user_id, active);

ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own goals" ON goals FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 8. PERSONAL RECORDS
-- ============================================
CREATE TABLE IF NOT EXISTS personal_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'fastest_1km', 'fastest_5km', 'fastest_10km',
    'longest_run', 'longest_streak', 'highest_weekly_volume'
  )),
  value NUMERIC NOT NULL,
  achieved_at TIMESTAMPTZ,
  run_id UUID REFERENCES runs(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_pr_user ON personal_records(user_id, category);

ALTER TABLE personal_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own personal records" ON personal_records FOR ALL USING (user_id = auth.uid());

-- ============================================
-- 9. ACHIEVEMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own achievements" ON achievements FOR ALL USING (user_id = auth.uid());

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
