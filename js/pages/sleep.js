/**
 * sleep.js — Sleep Tracking & Analysis page
 */
import { Chart, registerables } from 'chart.js';
import {
  demoSleep,
  demoDailySummaries,
} from '../utils/demoData.js';

Chart.register(...registerables);

/* ── Helpers ─────────────────────────────────────── */

function formatMinsToHM(mins) {
  if (!mins) return '0h 0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function formatTime(iso) {
  if (!iso) return '--:--';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function getSleepQualityConfig(score) {
  if (score >= 85) return { label: 'Excellent', color: '#06D6A0', emoji: '🌟' };
  if (score >= 70) return { label: 'Good', color: '#118AB2', emoji: '😊' };
  if (score >= 50) return { label: 'Fair', color: '#FFD166', emoji: '😐' };
  return { label: 'Poor', color: '#EF476F', emoji: '😴' };
}

function getRecoveryStatus(sleep, rhr) {
  const sleepFactor = Math.min((sleep?.sleep_score || 50) / 100, 1);
  const hrFactor = rhr ? Math.max(1 - (rhr - 50) / 30, 0) : 0.5;
  const score = Math.round(sleepFactor * 65 + hrFactor * 35);
  if (score >= 75) return { score, label: 'Fresh', color: '#06D6A0', bg: 'rgba(6,214,160,0.12)', icon: '🟢', rec: 'Ready for a hard workout!' };
  if (score >= 50) return { score, label: 'Normal', color: '#FFD166', bg: 'rgba(255,209,102,0.12)', icon: '🟡', rec: 'Easy to moderate effort today.' };
  return { score, label: 'Need Rest', color: '#EF476F', bg: 'rgba(239,71,111,0.12)', icon: '🔴', rec: 'Consider rest or very easy activity.' };
}

/* ── Render ───────────────────────────────────────── */

export async function renderSleep(container) {
  const latest = demoSleep[0];
  const todayDaily = demoDailySummaries[0];
  const qualityConfig = getSleepQualityConfig(latest.sleep_score);
  const recovery = getRecoveryStatus(latest, todayDaily?.resting_heart_rate);

  const sleepDebtTarget = 7.5 * 60; // 7h30m in minutes
  const debtMins = sleepDebtTarget - (latest.total_sleep_min || 0);
  const debtText = debtMins > 0 ? `-${formatMinsToHM(Math.abs(Math.round(debtMins)))}` : `+${formatMinsToHM(Math.abs(Math.round(debtMins)))}`;
  const debtColor = debtMins > 0 ? '#EF476F' : '#06D6A0';

  container.innerHTML = `
    <div class="dashboard-header">
      <h1 class="dashboard-header__greeting">😴 Sleep Tracking</h1>
      <p class="dashboard-header__subtitle">Monitor your sleep quality and recovery</p>
      <div class="demo-banner"><span>⚡</span> Demo Mode — Connect Supabase to sync real data</div>
    </div>

    <!-- Top Cards Row -->
    <div class="stat-cards-grid" style="margin-bottom:var(--space-xl)">
      <!-- Sleep Score -->
      <div class="glass-card stat-card" style="text-align:center">
        <div class="stat-card__icon" style="color:${qualityConfig.color}">${qualityConfig.emoji}</div>
        <div class="stat-card__value" style="font-size:3rem;color:${qualityConfig.color}">${latest.sleep_score}</div>
        <div class="stat-card__label">Sleep Score</div>
        <div class="stat-card__subtitle" style="color:${qualityConfig.color}">${qualityConfig.label}</div>
      </div>

      <!-- Last Night Summary -->
      <div class="glass-card stat-card">
        <div class="stat-card__label" style="margin-bottom:var(--space-sm)">Last Night</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">Duration</span><span class="text-mono">${formatMinsToHM(latest.total_sleep_min)}</span></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">Bedtime</span><span class="text-mono">${formatTime(latest.bed_time)}</span></div>
          <div style="display:flex;justify-content:space-between"><span style="color:var(--text-secondary)">Wake Up</span><span class="text-mono">${formatTime(latest.wake_time)}</span></div>
        </div>
      </div>

      <!-- Sleep Debt -->
      <div class="glass-card stat-card" style="text-align:center">
        <div class="stat-card__icon" style="color:${debtColor}">${debtMins > 0 ? '⚠️' : '✅'}</div>
        <div class="stat-card__value text-mono" style="font-size:2rem;color:${debtColor}">${debtText}</div>
        <div class="stat-card__label">Sleep Debt</div>
        <div class="stat-card__subtitle">Target: 7h 30m</div>
      </div>

      <!-- Recovery -->
      <div class="glass-card stat-card" style="text-align:center;border-left:3px solid ${recovery.color}">
        <div style="font-size:1.5rem">${recovery.icon}</div>
        <div class="stat-card__value" style="font-size:2rem;color:${recovery.color}">${recovery.score}</div>
        <div class="stat-card__label">Recovery: ${recovery.label}</div>
        <div class="stat-card__subtitle">${recovery.rec}</div>
      </div>
    </div>

    <!-- Sleep Stages Stacked Bar -->
    <div class="chart-section">
      <h2 class="section-title">🛏️ Sleep Stages (14 Nights)</h2>
      <div class="glass-card"><div class="chart-container" style="height:300px"><canvas id="sleep-stages-chart"></canvas></div></div>
    </div>

    <!-- Sleep Duration Trend -->
    <div class="chart-section">
      <h2 class="section-title">📈 Sleep Duration Trend</h2>
      <div class="glass-card"><div class="chart-container" style="height:280px"><canvas id="sleep-duration-chart"></canvas></div></div>
    </div>

    <!-- Sleep Score Trend -->
    <div class="chart-section">
      <h2 class="section-title">⭐ Sleep Score Trend</h2>
      <div class="glass-card"><div class="chart-container" style="height:250px"><canvas id="sleep-score-chart"></canvas></div></div>
    </div>

    <!-- Stage Distribution Doughnut -->
    <div class="chart-section">
      <h2 class="section-title">🔄 Average Stage Distribution</h2>
      <div class="glass-card" style="max-width:400px"><div class="chart-container" style="height:280px"><canvas id="sleep-stage-doughnut"></canvas></div></div>
    </div>
  `;

  requestAnimationFrame(() => {
    renderStagesChart();
    renderDurationChart();
    renderScoreChart();
    renderStageDoughnut();
  });
}

/* ── Charts ───────────────────────────────────────── */

const chartFont = { family: 'Inter' };
const gridColor = 'rgba(255,255,255,0.04)';
const tickColor = '#6B7280';

function renderStagesChart() {
  const canvas = document.getElementById('sleep-stages-chart');
  if (!canvas) return;
  const labels = demoSleep.slice().reverse().map(s => {
    const d = new Date(s.date);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });
  const reversed = demoSleep.slice().reverse();
  new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Deep', data: reversed.map(s => s.deep_sleep_min), backgroundColor: '#06D6A0', borderRadius: 2 },
        { label: 'Light', data: reversed.map(s => s.light_sleep_min), backgroundColor: '#118AB2', borderRadius: 2 },
        { label: 'REM', data: reversed.map(s => s.rem_sleep_min), backgroundColor: '#8B5CF6', borderRadius: 2 },
        { label: 'Awake', data: reversed.map(s => s.awake_min), backgroundColor: '#EF476F', borderRadius: 2 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: '#9CA3AF', font: chartFont, usePointStyle: true, pointStyle: 'rectRounded', padding: 16 } },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` ${ctx.dataset.label}: ${ctx.raw}m` } },
      },
      scales: {
        x: { stacked: true, grid: { display: false }, ticks: { color: tickColor, font: chartFont }, border: { display: false } },
        y: { stacked: true, grid: { color: gridColor }, ticks: { color: tickColor, font: { family: 'JetBrains Mono', size: 11 }, callback: v => `${v}m` }, border: { display: false } },
      },
      animation: { duration: 1000, easing: 'easeOutQuart' },
    },
  });
}

function renderDurationChart() {
  const canvas = document.getElementById('sleep-duration-chart');
  if (!canvas) return;
  const reversed = demoSleep.slice().reverse();
  const labels = reversed.map(s => new Date(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const data = reversed.map(s => +(s.total_sleep_min / 60).toFixed(1));
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, 'rgba(17,138,178,0.3)');
  grad.addColorStop(1, 'rgba(17,138,178,0.01)');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Sleep Duration',
        data,
        borderColor: '#118AB2', backgroundColor: grad, fill: true,
        tension: 0.4, pointRadius: 4, pointBackgroundColor: '#118AB2', pointBorderColor: '#0A0E1A', pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', borderColor: 'rgba(255,255,255,0.06)', borderWidth: 1, padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` ${ctx.raw}h` } },
        annotation: undefined,
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: tickColor, font: chartFont }, border: { display: false } },
        y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { family: 'JetBrains Mono', size: 11 }, callback: v => `${v}h` }, border: { display: false }, min: 4, max: 10 },
      },
      animation: { duration: 1200 },
    },
  });
}

function renderScoreChart() {
  const canvas = document.getElementById('sleep-score-chart');
  if (!canvas) return;
  const reversed = demoSleep.slice().reverse();
  const labels = reversed.map(s => new Date(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }));
  const data = reversed.map(s => s.sleep_score);
  new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Sleep Score',
        data,
        borderColor: '#8B5CF6',
        backgroundColor: 'rgba(139,92,246,0.1)',
        fill: true, tension: 0.4, pointRadius: 5, pointBackgroundColor: data.map(v => v >= 80 ? '#06D6A0' : v >= 60 ? '#8B5CF6' : '#EF476F'),
        pointBorderColor: '#0A0E1A', pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` Score: ${ctx.raw}` } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: tickColor, font: chartFont }, border: { display: false } },
        y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { family: 'JetBrains Mono', size: 11 } }, border: { display: false }, min: 0, max: 100 },
      },
    },
  });
}

function renderStageDoughnut() {
  const canvas = document.getElementById('sleep-stage-doughnut');
  if (!canvas) return;
  const avgDeep = Math.round(demoSleep.reduce((s, d) => s + d.deep_sleep_min, 0) / demoSleep.length);
  const avgLight = Math.round(demoSleep.reduce((s, d) => s + d.light_sleep_min, 0) / demoSleep.length);
  const avgRem = Math.round(demoSleep.reduce((s, d) => s + d.rem_sleep_min, 0) / demoSleep.length);
  const avgAwake = Math.round(demoSleep.reduce((s, d) => s + d.awake_min, 0) / demoSleep.length);
  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Deep', 'Light', 'REM', 'Awake'],
      datasets: [{ data: [avgDeep, avgLight, avgRem, avgAwake], backgroundColor: ['#06D6A0', '#118AB2', '#8B5CF6', '#EF476F'], borderColor: '#0A0E1A', borderWidth: 3, hoverOffset: 8 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { color: '#9CA3AF', font: chartFont, usePointStyle: true, padding: 16 } },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}m avg` } },
      },
      animation: { animateRotate: true, duration: 1200 },
    },
  });
}
