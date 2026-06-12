/**
 * dashboard.js — Main dashboard page renderer
 */
import { Chart, registerables } from 'chart.js';
import { createStatCard } from '../components/statCard.js';
import { createRunCard } from '../components/runCard.js';
import { showToast } from '../components/toast.js';
import {
  demoRuns,
  demoUser,
  demoGoals,
  getRunsInRange,
  getTodaySummary,
  getLatestSleep,
  getLatestStress,
  getWeeklyDistanceKm,
  getWeeklyAvgPace,
  getPrevWeekAvgPace,
  getStreak,
  getWeeklyChartData,
} from '../utils/demoData.js';

Chart.register(...registerables);

/* ─── Helpers ──────────────────────────────────────────── */

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatPace(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return '--:--';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getRecoveryScore(sleep, stress) {
  if (!sleep || !stress) return null;
  // Simple weighted formula
  const sleepFactor = Math.min(sleep.sleep_score / 100, 1);
  const stressFactor = Math.max(1 - stress.avg_stress / 100, 0);
  return Math.round((sleepFactor * 60 + stressFactor * 40));
}

function getRecoveryConfig(score) {
  if (score >= 80) return { label: 'Excellent', color: '#06D6A0', bg: 'rgba(6,214,160,0.12)', rec: 'You\'re fully recovered. Great day for a hard workout or race!' };
  if (score >= 60) return { label: 'Good', color: '#118AB2', bg: 'rgba(17,138,178,0.12)', rec: 'Solid recovery. You can push a moderate-intensity session today.' };
  if (score >= 40) return { label: 'Fair', color: '#FFD166', bg: 'rgba(255,209,102,0.12)', rec: 'Recovery is adequate. Consider an easy run or cross-training.' };
  return { label: 'Low', color: '#EF476F', bg: 'rgba(239,71,111,0.12)', rec: 'Your body needs rest. A rest day or gentle walk is recommended.' };
}

function generateInsight() {
  const weekRuns = getRunsInRange(7);
  const totalKm = weekRuns.reduce((sum, r) => sum + (r.distance_m || 0), 0) / 1000;
  const avgPace = getWeeklyAvgPace();
  const prevPace = getPrevWeekAvgPace();
  const streak = getStreak();

  const insights = [];

  if (totalKm > demoGoals.weekly_distance_km * 0.8) {
    insights.push(`You're ${(totalKm / demoGoals.weekly_distance_km * 100).toFixed(0)}% toward your weekly distance goal — keep pushing!`);
  }

  if (prevPace && avgPace < prevPace) {
    const diff = prevPace - avgPace;
    insights.push(`Your average pace improved by ${diff}s/km compared to last week. Solid progress! 📈`);
  }

  if (streak >= 3) {
    insights.push(`You're on a ${streak}-day running streak. Consistency builds fitness! 🔥`);
  }

  if (weekRuns.length >= 4) {
    insights.push(`${weekRuns.length} runs this week — you're staying active and building a strong aerobic base.`);
  }

  if (insights.length === 0) {
    insights.push('Keep logging your runs to get personalized insights. Every kilometer counts! 💪');
  }

  return insights.join(' ');
}

/* ─── Skeleton Loader ──────────────────────────────────── */

function renderSkeleton(container) {
  container.innerHTML = `
    <div class="dashboard-header">
      <div class="skeleton" style="width:280px;height:32px;margin-bottom:8px"></div>
      <div class="skeleton" style="width:200px;height:18px"></div>
    </div>
    <div class="skeleton glass-card" style="height:80px;margin-bottom:var(--space-xl)"></div>
    <div class="stat-cards-grid">
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
    </div>
    <div class="skeleton skeleton-chart glass-card" style="margin-bottom:var(--space-xl)"></div>
    <div class="skeleton" style="height:72px;margin-bottom:8px"></div>
    <div class="skeleton" style="height:72px;margin-bottom:8px"></div>
    <div class="skeleton" style="height:72px"></div>
  `;
}

/* ─── Chart ────────────────────────────────────────────── */

function renderWeeklyChart(canvas) {
  const { labels, data } = getWeeklyChartData();

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 260);
  gradient.addColorStop(0, 'rgba(6,214,160,0.35)');
  gradient.addColorStop(1, 'rgba(6,214,160,0.02)');

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Distance (km)',
        data,
        backgroundColor: gradient,
        borderColor: '#06D6A0',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        hoverBackgroundColor: 'rgba(6,214,160,0.5)',
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1F2937',
          titleColor: '#F9FAFB',
          bodyColor: '#9CA3AF',
          borderColor: 'rgba(255,255,255,0.06)',
          borderWidth: 1,
          padding: 12,
          cornerRadius: 8,
          titleFont: { family: 'Outfit', weight: '600' },
          bodyFont: { family: 'JetBrains Mono' },
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(1)} km`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: '#6B7280',
            font: { family: 'Inter', size: 12 },
          },
          border: { display: false },
        },
        y: {
          grid: {
            color: 'rgba(255,255,255,0.04)',
            drawBorder: false,
          },
          ticks: {
            color: '#6B7280',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: (v) => `${v} km`,
          },
          border: { display: false },
          beginAtZero: true,
        },
      },
      animation: {
        duration: 1200,
        easing: 'easeOutQuart',
      },
    },
  });
}

/* ─── Main Render ──────────────────────────────────────── */

export async function renderDashboard(container) {
  // Show skeleton first
  renderSkeleton(container);

  // Simulate data fetching delay
  await new Promise(resolve => setTimeout(resolve, 600));

  // Gather data
  const user = demoUser;
  const weeklyKm = getWeeklyDistanceKm();
  const avgPace = getWeeklyAvgPace();
  const prevPace = getPrevWeekAvgPace();
  const streak = getStreak();
  const todaySummary = getTodaySummary();
  const latestSleep = getLatestSleep();
  const latestStress = getLatestStress();
  const recentRuns = demoRuns.slice(0, 3);
  const recoveryScore = getRecoveryScore(latestSleep, latestStress);
  const recoveryConfig = recoveryScore !== null ? getRecoveryConfig(recoveryScore) : null;

  // Pace trend
  let paceTrend = 'none';
  let paceTrendValue = '';
  let paceTrendUpIsGood = false; // For pace, lower is better
  if (prevPace && avgPace) {
    const diff = avgPace - prevPace;
    if (Math.abs(diff) >= 2) {
      paceTrend = diff > 0 ? 'up' : 'down';
      paceTrendValue = `${Math.abs(diff)}s/km`;
    }
  }

  // Clear skeleton and render
  container.innerHTML = '';

  // ── Page Header ─────────
  const header = document.createElement('div');
  header.className = 'dashboard-header';
  header.innerHTML = `
    <h1 class="dashboard-header__greeting">${getGreeting()}, ${user.name} 👋</h1>
    <p class="dashboard-header__subtitle">Here's your running overview for this week</p>
    <div class="demo-banner">
      <span>⚡</span> Demo Mode — Connect Supabase to sync real data
    </div>
  `;
  container.appendChild(header);

  // ── Recovery Card ─────────
  if (recoveryConfig) {
    const recoveryCard = document.createElement('div');
    recoveryCard.className = 'glass-card recovery-card';
    recoveryCard.innerHTML = `
      <div class="recovery-card__score" style="background:${recoveryConfig.bg};color:${recoveryConfig.color};border:2px solid ${recoveryConfig.color}">${recoveryScore}</div>
      <div class="recovery-card__info">
        <div class="recovery-card__title">Recovery: ${recoveryConfig.label}</div>
        <div class="recovery-card__recommendation">${recoveryConfig.rec}</div>
      </div>
    `;
    container.appendChild(recoveryCard);
  }

  // ── Stat Cards Grid ─────────
  const statsGrid = document.createElement('div');
  statsGrid.className = 'stat-cards-grid';

  // 1. Weekly Distance
  statsGrid.appendChild(createStatCard({
    id: 'stat-weekly-distance',
    label: 'Weekly Distance',
    value: parseFloat(weeklyKm.toFixed(1)),
    unit: 'km',
    color: '#06D6A0',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    subtitle: `Goal: ${demoGoals.weekly_distance_km} km`,
    progressRing: { current: weeklyKm, max: demoGoals.weekly_distance_km },
  }));

  // 2. Avg Pace
  statsGrid.appendChild(createStatCard({
    id: 'stat-avg-pace',
    label: 'Avg Pace',
    value: formatPace(avgPace),
    unit: '/km',
    color: '#118AB2',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    trend: paceTrend,
    trendValue: paceTrendValue,
    trendUpIsGood: false,
  }));

  // 3. Streak
  const streakCard = createStatCard({
    id: 'stat-streak',
    label: 'Run Streak',
    value: streak,
    unit: 'days',
    color: '#F77F00',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    subtitle: streak >= 7 ? `<span class="fire-anim">🔥</span> On fire!` : 'Keep it going!',
    extraClass: streak >= 7 ? 'streak-fire' : '',
  });
  statsGrid.appendChild(streakCard);

  // 4. Resting HR
  const restingHR = todaySummary.resting_heart_rate;
  statsGrid.appendChild(createStatCard({
    id: 'stat-resting-hr',
    label: 'Resting HR',
    value: restingHR,
    unit: 'bpm',
    color: '#EF476F',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z"/></svg>`,
    subtitle: `<span class="pulse-anim">❤️</span> Healthy range`,
  }));

  container.appendChild(statsGrid);

  // ── Weekly Distance Chart ─────────
  const chartSection = document.createElement('div');
  chartSection.className = 'chart-section';
  chartSection.innerHTML = `
    <h2 class="section-title">📊 Weekly Distance</h2>
    <div class="glass-card">
      <div class="chart-container">
        <canvas id="weekly-chart"></canvas>
      </div>
    </div>
  `;
  container.appendChild(chartSection);

  // Init chart after DOM is ready
  requestAnimationFrame(() => {
    const canvas = document.getElementById('weekly-chart');
    if (canvas) renderWeeklyChart(canvas);
  });

  // ── Today's Activity Mini Cards ─────────
  const activitySection = document.createElement('div');
  activitySection.innerHTML = `<h2 class="section-title">🏃 Today's Activity</h2>`;
  const activityGrid = document.createElement('div');
  activityGrid.className = 'activity-cards-grid';

  const miniCards = [
    { icon: '👟', value: todaySummary.steps.toLocaleString(), label: 'Steps' },
    { icon: '🔥', value: todaySummary.calories_active, label: 'Active Cal' },
    { icon: '⏱️', value: `${todaySummary.active_minutes}`, label: 'Active Min' },
  ];

  miniCards.forEach(mc => {
    const card = document.createElement('div');
    card.className = 'glass-card activity-mini-card';
    card.innerHTML = `
      <div class="activity-mini-card__icon">${mc.icon}</div>
      <div class="activity-mini-card__value">${mc.value}</div>
      <div class="activity-mini-card__label">${mc.label}</div>
    `;
    activityGrid.appendChild(card);
  });

  activitySection.appendChild(activityGrid);
  container.appendChild(activitySection);

  // ── Recent Runs ─────────
  const runsSection = document.createElement('div');
  runsSection.innerHTML = `<h2 class="section-title">🏅 Recent Runs</h2>`;
  const runsList = document.createElement('div');
  runsList.className = 'recent-runs-list';

  recentRuns.forEach(run => {
    runsList.appendChild(createRunCard(run));
  });

  runsSection.appendChild(runsList);
  container.appendChild(runsSection);

  // ── Quick Insights ─────────
  const insightsSection = document.createElement('div');
  insightsSection.innerHTML = `<h2 class="section-title">💡 Quick Insights</h2>`;
  const insightsCard = document.createElement('div');
  insightsCard.className = 'glass-card insights-card';
  insightsCard.innerHTML = `
    <div class="insights-card__icon">🧠</div>
    <div class="insights-card__content">
      <div class="insights-card__title">Weekly Analysis</div>
      <div class="insights-card__text">${generateInsight()}</div>
    </div>
  `;
  insightsSection.appendChild(insightsCard);
  container.appendChild(insightsSection);

  // ── FAB — Log Run ─────────
  let fab = document.getElementById('fab-log-run');
  if (!fab) {
    fab = document.createElement('button');
    fab.id = 'fab-log-run';
    fab.className = 'fab';
    fab.title = 'Log a run';
    fab.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
    fab.addEventListener('click', () => {
      showToast({ message: 'Log Run coming soon!', type: 'info' });
    });
    document.body.appendChild(fab);
  }
}
