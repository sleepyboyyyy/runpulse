/**
 * progress.js — Progress & Analytics page
 * Pace trend, weekly volume, monthly comparison, heatmap, distribution charts.
 */
import { Chart, registerables } from 'chart.js';
import { demoRuns } from '../utils/demoData.js';

Chart.register(...registerables);

/* ─── Helpers ──────────────────────────────────────────── */

function fmtPace(sPerKm) {
  if (!sPerKm || sPerKm <= 0) return '--:--';
  const m = Math.floor(sPerKm / 60);
  const s = Math.round(sPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtShortDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const CHART_TOOLTIP = {
  backgroundColor: '#1F2937',
  titleColor: '#F9FAFB',
  bodyColor: '#9CA3AF',
  borderColor: 'rgba(255,255,255,0.06)',
  borderWidth: 1,
  padding: 12,
  cornerRadius: 8,
  titleFont: { family: 'Outfit', weight: '600' },
  bodyFont: { family: 'JetBrains Mono' },
};

/* ─── Data Preparation ─────────────────────────────────── */

function getWeeklyVolumeData(weeks = 8) {
  const result = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - w * 7);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 7);

    const weekRuns = demoRuns.filter(r => {
      const d = new Date(r.started_at);
      return d >= weekStart && d < weekEnd;
    });

    const distKm = weekRuns.reduce((s, r) => s + r.distance_m, 0) / 1000;
    const count = weekRuns.length;

    result.push({
      label: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      distance: parseFloat(distKm.toFixed(1)),
      runs: count,
    });
  }
  return result;
}

function getMonthStats(offset = 0) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 0, 23, 59, 59);

  const monthRuns = demoRuns.filter(r => {
    const d = new Date(r.started_at);
    return d >= start && d <= end;
  });

  const totalDist = monthRuns.reduce((s, r) => s + r.distance_m, 0) / 1000;
  const totalCal = monthRuns.reduce((s, r) => s + (r.calories || 0), 0);
  const avgPace = monthRuns.length > 0
    ? monthRuns.reduce((s, r) => s + r.avg_pace_s_per_km, 0) / monthRuns.length
    : 0;

  return {
    month: start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    distance: totalDist,
    runs: monthRuns.length,
    avgPace,
    calories: totalCal,
  };
}

function getHeatmapData(days = 90) {
  const map = {};
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    map[key] = 0;
  }
  demoRuns.forEach(r => {
    const key = r.started_at.split('T')[0];
    if (map[key] !== undefined) {
      map[key] += r.distance_m / 1000;
    }
  });
  return map;
}

function getTimeOfDayDistribution() {
  const buckets = { morning: 0, afternoon: 0, evening: 0 };
  demoRuns.forEach(r => {
    const h = new Date(r.started_at).getHours();
    if (h < 12) buckets.morning++;
    else if (h < 17) buckets.afternoon++;
    else buckets.evening++;
  });
  return buckets;
}

function getDayOfWeekDistribution() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const counts = Array(7).fill(0);
  demoRuns.forEach(r => {
    counts[new Date(r.started_at).getDay()]++;
  });
  return { labels: days, data: counts };
}

/* ─── Chart Builders ───────────────────────────────────── */

function buildPaceTrendChart(canvas) {
  const sorted = [...demoRuns].sort((a, b) => new Date(a.started_at) - new Date(b.started_at));
  const last20 = sorted.slice(-20);
  const labels = last20.map(r => fmtShortDate(r.started_at));
  const values = last20.map(r => r.avg_pace_s_per_km);
  const bestPace = Math.min(...values);

  const colors = values.map(v => v === bestPace ? '#06D6A0' : '#118AB2');
  const radii = values.map(v => v === bestPace ? 8 : 4);

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, 'rgba(17,138,178,0.2)');
  gradient.addColorStop(1, 'rgba(17,138,178,0.01)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Pace',
        data: values,
        borderColor: '#118AB2',
        backgroundColor: gradient,
        fill: true,
        tension: 0.3,
        pointRadius: radii,
        pointBackgroundColor: colors,
        pointBorderColor: '#0A0E1A',
        pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          ...CHART_TOOLTIP,
          callbacks: { label: ctx => ` Pace: ${fmtPace(ctx.parsed.y)}/km` },
        },
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#9CA3AF', font: { family: 'Inter', size: 11 } }, border: { display: false } },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: {
            color: '#9CA3AF',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: v => fmtPace(v),
          },
          border: { display: false },
          reverse: true,
        },
      },
      animation: { duration: 1200, easing: 'easeOutQuart' },
    },
  });
}

function buildWeeklyVolumeChart(canvas) {
  const data = getWeeklyVolumeData();

  const ctx = canvas.getContext('2d');
  const distGrad = ctx.createLinearGradient(0, 0, 0, 260);
  distGrad.addColorStop(0, 'rgba(6,214,160,0.7)');
  distGrad.addColorStop(1, 'rgba(6,214,160,0.2)');

  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.map(d => d.label),
      datasets: [
        {
          label: 'Distance (km)',
          data: data.map(d => d.distance),
          backgroundColor: distGrad,
          borderColor: '#06D6A0',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
          yAxisID: 'y',
        },
        {
          label: 'Runs',
          data: data.map(d => d.runs),
          backgroundColor: 'rgba(17,138,178,0.5)',
          borderColor: '#118AB2',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
          yAxisID: 'y1',
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { color: '#9CA3AF', font: { family: 'Inter', size: 12 }, boxWidth: 12, borderRadius: 4 },
        },
        tooltip: CHART_TOOLTIP,
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#6B7280', font: { family: 'Inter', size: 11 } }, border: { display: false } },
        y: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#6B7280', font: { family: 'JetBrains Mono', size: 11 }, callback: v => `${v}km` },
          border: { display: false },
          beginAtZero: true,
          position: 'left',
        },
        y1: {
          grid: { display: false },
          ticks: { color: '#6B7280', font: { family: 'JetBrains Mono', size: 11 } },
          border: { display: false },
          beginAtZero: true,
          position: 'right',
        },
      },
      animation: { duration: 1200, easing: 'easeOutQuart' },
    },
  });
}

function buildTimeOfDayChart(canvas) {
  const dist = getTimeOfDayDistribution();
  return new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ['Morning', 'Afternoon', 'Evening'],
      datasets: [{
        data: [dist.morning, dist.afternoon, dist.evening],
        backgroundColor: ['#FFD166', '#118AB2', '#8B5CF6'],
        borderColor: '#0A0E1A',
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color: '#9CA3AF', font: { family: 'Inter', size: 12 }, boxWidth: 10, padding: 16 },
        },
        tooltip: CHART_TOOLTIP,
      },
    },
  });
}

function buildDayOfWeekChart(canvas) {
  const { labels, data } = getDayOfWeekDistribution();
  return new Chart(canvas.getContext('2d'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Runs',
        data,
        backgroundColor: 'rgba(139,92,246,0.5)',
        borderColor: '#8B5CF6',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: CHART_TOOLTIP },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#9CA3AF', font: { family: 'Inter', size: 11 } }, border: { display: false } },
        y: {
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#9CA3AF', font: { family: 'JetBrains Mono', size: 11 }, stepSize: 1 },
          border: { display: false },
          beginAtZero: true,
        },
      },
      animation: { duration: 1200, easing: 'easeOutQuart' },
    },
  });
}

/* ─── Heatmap ──────────────────────────────────────────── */

function buildHeatmap() {
  const data = getHeatmapData(90);
  const entries = Object.entries(data).sort((a, b) => a[0].localeCompare(b[0]));
  const maxKm = Math.max(...entries.map(e => e[1]), 1);

  let html = '<div class="heatmap-grid">';

  // Month labels
  const months = new Set();
  entries.forEach(([dateStr]) => {
    const d = new Date(dateStr);
    const key = d.toLocaleDateString('en-US', { month: 'short' });
    months.add(key);
  });

  entries.forEach(([dateStr, km]) => {
    const intensity = km > 0 ? Math.max(0.15, Math.min(km / maxKm, 1)) : 0;
    const d = new Date(dateStr);
    const tooltip = `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${km.toFixed(1)} km`;
    html += `<div class="heatmap-cell" title="${tooltip}" style="background:rgba(6,214,160,${intensity})"></div>`;
  });

  html += '</div>';
  return html;
}

/* ─── Main Render ──────────────────────────────────────── */

export async function renderProgress() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const current = getMonthStats(0);
  const last = getMonthStats(1);

  const distChange = last.distance > 0 ? ((current.distance - last.distance) / last.distance * 100) : 0;
  const runsChange = last.runs > 0 ? ((current.runs - last.runs) / last.runs * 100) : 0;
  const paceChange = last.avgPace > 0 ? ((last.avgPace - current.avgPace) / last.avgPace * 100) : 0;
  const calChange = last.calories > 0 ? ((current.calories - last.calories) / last.calories * 100) : 0;

  function changeBadge(pct, inverseLower = false) {
    const isGood = inverseLower ? pct > 0 : pct > 0;
    const cls = pct === 0 ? 'neutral' : (isGood ? 'positive' : 'negative');
    const arrow = pct > 0 ? '↑' : pct < 0 ? '↓' : '→';
    return `<span class="data-delta ${cls}">${arrow} ${Math.abs(pct).toFixed(0)}%</span>`;
  }

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-header__title">Progress</h1>
        <p class="page-header__subtitle">Track your improvement over time</p>
      </div>
    </div>

    <!-- Monthly Comparison -->
    <div class="stat-grid" style="margin-bottom:var(--space-6)">
      <div class="glass-card stat-card">
        <div class="stat-card__label">Monthly Distance</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-primary)">${current.distance.toFixed(1)}</span>
          <span class="stat-card__unit">km</span>
        </div>
        <div style="margin-top:var(--space-2)">${changeBadge(distChange)}</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Monthly Runs</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-secondary)">${current.runs}</span>
        </div>
        <div style="margin-top:var(--space-2)">${changeBadge(runsChange)}</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Avg Pace</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-warning)">${fmtPace(current.avgPace)}</span>
          <span class="stat-card__unit">/km</span>
        </div>
        <div style="margin-top:var(--space-2)">${changeBadge(paceChange, true)}</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Calories Burned</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-danger)">${current.calories.toLocaleString()}</span>
        </div>
        <div style="margin-top:var(--space-2)">${changeBadge(calChange)}</div>
      </div>
    </div>

    <!-- Charts Row 1 -->
    <div class="grid-2" style="margin-bottom:var(--space-6)">
      <div class="chart-card pace-trend">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">🏃 Pace Trend</div>
            <div class="chart-header__subtitle">Last ${Math.min(demoRuns.length, 20)} runs • Best pace highlighted</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="pace-trend-chart"></canvas></div>
      </div>

      <div class="chart-card weekly-volume">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">📊 Weekly Volume</div>
            <div class="chart-header__subtitle">Distance & run count — 8 weeks</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="weekly-volume-chart"></canvas></div>
      </div>
    </div>

    <!-- Activity Heatmap -->
    <div class="chart-card" style="margin-bottom:var(--space-6)">
      <div class="chart-header">
        <div class="chart-header__left">
          <div class="chart-header__title">🗓️ Activity Heatmap</div>
          <div class="chart-header__subtitle">Running activity — last 90 days (greener = more distance)</div>
        </div>
      </div>
      ${buildHeatmap()}
    </div>

    <!-- Distribution Charts -->
    <div class="grid-2">
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">🕐 Time of Day</div>
            <div class="chart-header__subtitle">When do you run?</div>
          </div>
        </div>
        <div class="chart-wrapper" style="max-width:280px;margin:0 auto;height:280px"><canvas id="time-of-day-chart"></canvas></div>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">📅 Day of Week</div>
            <div class="chart-header__subtitle">Which days are busiest?</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="day-of-week-chart"></canvas></div>
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    const c1 = document.getElementById('pace-trend-chart');
    const c2 = document.getElementById('weekly-volume-chart');
    const c3 = document.getElementById('time-of-day-chart');
    const c4 = document.getElementById('day-of-week-chart');
    if (c1) buildPaceTrendChart(c1);
    if (c2) buildWeeklyVolumeChart(c2);
    if (c3) buildTimeOfDayChart(c3);
    if (c4) buildDayOfWeekChart(c4);
  });
}
