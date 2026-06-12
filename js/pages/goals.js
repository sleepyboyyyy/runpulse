/**
 * goals.js — Goals & Achievements page
 */
import { demoRuns, demoGoals, demoAchievements, getWeeklyDistanceKm, getRunsInRange, getStreak } from '../utils/demoData.js';
import { createBadge } from '../components/badge.js';
import { triggerConfetti } from '../components/confetti.js';
import { showToast } from '../components/toast.js';

/* ── Helpers ──────────────────────────────────────── */

function formatPace(sPerKm) {
  if (!sPerKm) return '--:--';
  const m = Math.floor(sPerKm / 60);
  const s = Math.round(sPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getPersonalRecords() {
  const qualifying = demoRuns.filter(r => r.distance_m >= 1000 && r.avg_pace_s_per_km > 0);
  const fastestPace = qualifying.length ? qualifying.reduce((min, r) => r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min) : null;
  const fastest5k = qualifying.filter(r => r.distance_m >= 5000).reduce((min, r) => !min || r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min, null);
  const fastest10k = qualifying.filter(r => r.distance_m >= 10000).reduce((min, r) => !min || r.avg_pace_s_per_km < min.avg_pace_s_per_km ? r : min, null);
  const longest = demoRuns.reduce((max, r) => (r.distance_m || 0) > (max.distance_m || 0) ? r : max, demoRuns[0]);
  const streak = getStreak();
  return [
    { icon: '⚡', label: 'Fastest Pace', value: fastestPace ? `${formatPace(fastestPace.avg_pace_s_per_km)} /km` : '--', sub: fastestPace ? `${(fastestPace.distance_m / 1000).toFixed(1)} km run` : '' },
    { icon: '🏅', label: 'Fastest 5K', value: fastest5k ? `${formatPace(fastest5k.avg_pace_s_per_km)} /km` : '--', sub: fastest5k ? `${Math.round(fastest5k.duration_s / 60)} min total` : 'Not yet' },
    { icon: '🏆', label: 'Fastest 10K', value: fastest10k ? `${formatPace(fastest10k.avg_pace_s_per_km)} /km` : '--', sub: fastest10k ? `${Math.round(fastest10k.duration_s / 60)} min total` : 'Not yet' },
    { icon: '📏', label: 'Longest Run', value: `${(longest.distance_m / 1000).toFixed(1)} km`, sub: `${Math.round(longest.duration_s / 60)} min` },
    { icon: '🔥', label: 'Longest Streak', value: `${streak} days`, sub: streak >= 7 ? 'On fire!' : 'Keep going!' },
  ];
}

/* ── Render ───────────────────────────────────────── */

export async function renderGoals(container) {
  const weeklyKm = getWeeklyDistanceKm();
  const weeklyRuns = getRunsInRange(7).length;
  const records = getPersonalRecords();

  const goals = [
    { label: 'Weekly Distance', current: weeklyKm, target: demoGoals.weekly_distance_km, unit: 'km', color: '#06D6A0', icon: '📏' },
    { label: 'Weekly Runs', current: weeklyRuns, target: demoGoals.weekly_runs, unit: 'runs', color: '#118AB2', icon: '🏃' },
    { label: 'Monthly Distance', current: demoRuns.filter(r => {
      const d = new Date(r.started_at);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).reduce((sum, r) => sum + (r.distance_m || 0), 0) / 1000, target: demoGoals.monthly_distance_km, unit: 'km', color: '#8B5CF6', icon: '📅' },
  ];

  container.innerHTML = `
    <div class="dashboard-header">
      <h1 class="dashboard-header__greeting">🎯 Goals & Achievements</h1>
      <p class="dashboard-header__subtitle">Track your progress and celebrate milestones</p>
      <div class="demo-banner"><span>⚡</span> Demo Mode</div>
    </div>

    <!-- Active Goals -->
    <div class="chart-section">
      <h2 class="section-title">📊 Active Goals</h2>
      <div class="goals-list" style="display:flex;flex-direction:column;gap:var(--space-md)">
        ${goals.map(g => {
          const pct = Math.min((g.current / g.target) * 100, 100);
          const isComplete = pct >= 100;
          return `
            <div class="glass-card" style="padding:var(--space-lg);${isComplete ? `border-left:3px solid ${g.color}` : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                <div style="display:flex;align-items:center;gap:10px">
                  <span style="font-size:1.4rem">${g.icon}</span>
                  <div>
                    <div style="font-weight:600;font-family:Outfit">${g.label}</div>
                    <div style="color:var(--text-secondary);font-size:0.85rem">${isComplete ? '✅ Completed!' : `${g.current.toFixed(1)} / ${g.target} ${g.unit}`}</div>
                  </div>
                </div>
                <span class="text-mono" style="font-size:1.5rem;color:${g.color};font-weight:700">${Math.round(pct)}%</span>
              </div>
              <div style="height:8px;border-radius:4px;background:rgba(255,255,255,0.06);overflow:hidden">
                <div class="progress-fill" style="height:100%;width:${pct}%;background:${g.color};border-radius:4px;transition:width 1.5s ease"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Personal Records -->
    <div class="chart-section">
      <h2 class="section-title">🏅 Personal Records</h2>
      <div class="stat-cards-grid" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))">
        ${records.map(r => `
          <div class="glass-card stat-card" style="text-align:center;padding:var(--space-lg)">
            <div style="font-size:2rem;margin-bottom:8px">${r.icon}</div>
            <div class="text-mono" style="font-size:1.3rem;color:var(--text-primary);font-weight:600;margin-bottom:4px">${r.value}</div>
            <div style="font-weight:600;font-family:Outfit;font-size:0.9rem;color:var(--text-primary)">${r.label}</div>
            <div style="color:var(--text-secondary);font-size:0.8rem;margin-top:4px">${r.sub}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Achievements -->
    <div class="chart-section">
      <h2 class="section-title">🏆 Achievements (${demoAchievements.filter(a => a.unlocked).length}/${demoAchievements.length})</h2>
      <div class="achievements-grid" id="achievements-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-md)">
      </div>
    </div>
  `;

  // Render achievement badges
  const grid = container.querySelector('#achievements-grid');
  demoAchievements.forEach(ach => {
    grid.appendChild(createBadge({
      emoji: ach.emoji,
      name: ach.name,
      description: ach.description,
      unlocked: ach.unlocked,
      unlockedAt: ach.unlockedAt,
    }));
  });

  // Animate progress bars
  requestAnimationFrame(() => {
    container.querySelectorAll('.progress-fill').forEach(el => {
      const width = el.style.width;
      el.style.width = '0%';
      requestAnimationFrame(() => { el.style.width = width; });
    });
  });
}
