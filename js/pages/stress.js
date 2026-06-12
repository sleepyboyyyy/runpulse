/**
 * stress.js — Stress Monitoring & HRV Analysis page
 */
import { Chart, registerables } from 'chart.js';
import { demoStress, demoDailySummaries, demoRuns } from '../utils/demoData.js';

Chart.register(...registerables);

/* ── Helpers ──────────────────────────────────────── */

function getStressConfig(level) {
  if (level <= 25) return { label: 'Relaxed', color: '#06D6A0', bg: 'rgba(6,214,160,0.15)', emoji: '😌' };
  if (level <= 50) return { label: 'Normal', color: '#FFD166', bg: 'rgba(255,209,102,0.15)', emoji: '🙂' };
  if (level <= 75) return { label: 'High', color: '#F77F00', bg: 'rgba(247,127,0,0.15)', emoji: '😰' };
  return { label: 'Very High', color: '#EF476F', bg: 'rgba(239,71,111,0.15)', emoji: '🤯' };
}

// Generate synthetic hourly stress for today
function generateHourlyStress() {
  const hours = [];
  for (let h = 0; h < 24; h++) {
    let base = 30;
    if (h >= 0 && h < 6) base = 15 + Math.random() * 10;      // sleep - low
    else if (h >= 6 && h < 9) base = 25 + Math.random() * 15;  // morning
    else if (h >= 9 && h < 12) base = 35 + Math.random() * 25; // work
    else if (h >= 12 && h < 14) base = 25 + Math.random() * 15; // lunch
    else if (h >= 14 && h < 18) base = 40 + Math.random() * 30; // afternoon work peak
    else if (h >= 18 && h < 21) base = 25 + Math.random() * 20; // evening wind down
    else base = 20 + Math.random() * 10; // night
    hours.push({ hour: h, stress: Math.round(base) });
  }
  return hours;
}

// Generate synthetic HRV data (30 days)
function generateHRVData() {
  return Array.from({ length: 30 }, (_, i) => ({
    day: i,
    rmssd: Math.round(35 + Math.random() * 30 + (i * 0.3)), // slight improving trend
  }));
}

/* ── Breathing Animation ─────────────────────────── */

function initBreathingExercise(section) {
  const circle = section.querySelector('.breathing-circle');
  const phaseText = section.querySelector('.breathing-phase');
  const timerText = section.querySelector('.breathing-timer');
  const startBtn = section.querySelector('.breathing-start');
  let interval = null;
  let phase = 'idle';
  let elapsed = 0;
  let cycleTime = 0;
  const duration = 60; // 1 minute

  const phases = [
    { name: 'Inhale', time: 4, scale: 1.6 },
    { name: 'Hold', time: 4, scale: 1.6 },
    { name: 'Exhale', time: 6, scale: 1 },
  ];

  function updateUI() {
    const remaining = duration - elapsed;
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    timerText.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function runCycle() {
    let phaseIdx = 0;
    let phaseElapsed = 0;

    function tick() {
      if (elapsed >= duration) {
        stop();
        phaseText.textContent = 'Complete 🧘';
        circle.style.transform = 'scale(1)';
        return;
      }

      const currentPhase = phases[phaseIdx];
      phaseText.textContent = currentPhase.name;
      circle.style.transform = `scale(${currentPhase.scale})`;
      circle.style.transition = `transform ${currentPhase.time}s ease-in-out`;

      phaseElapsed++;
      elapsed++;
      updateUI();

      if (phaseElapsed >= currentPhase.time) {
        phaseIdx = (phaseIdx + 1) % phases.length;
        phaseElapsed = 0;
      }
    }

    interval = setInterval(tick, 1000);
    tick();
  }

  function stop() {
    clearInterval(interval);
    interval = null;
    phase = 'idle';
    startBtn.textContent = 'Start Breathing';
    startBtn.classList.remove('btn--danger');
    startBtn.classList.add('btn--primary');
  }

  startBtn.addEventListener('click', () => {
    if (interval) {
      stop();
      phaseText.textContent = 'Ready';
      circle.style.transform = 'scale(1)';
      circle.style.transition = 'transform 0.5s ease';
      elapsed = 0;
      updateUI();
    } else {
      elapsed = 0;
      phase = 'active';
      startBtn.textContent = 'Stop';
      startBtn.classList.remove('btn--primary');
      startBtn.classList.add('btn--danger');
      runCycle();
    }
  });
}

/* ── Render ───────────────────────────────────────── */

export async function renderStress(container) {
  const today = demoStress[0];
  const config = getStressConfig(today.avg_stress);
  const hourlyData = generateHourlyStress();
  const hrvData = generateHRVData();

  container.innerHTML = `
    <div class="dashboard-header">
      <h1 class="dashboard-header__greeting">🧠 Stress Monitoring</h1>
      <p class="dashboard-header__subtitle">Track stress levels and HRV from your Galaxy Fit 3</p>
      <div class="demo-banner"><span>⚡</span> Demo Mode</div>
    </div>

    <!-- Top Row -->
    <div class="stat-cards-grid" style="margin-bottom:var(--space-xl)">
      <!-- Current Stress Gauge -->
      <div class="glass-card stat-card" style="text-align:center">
        <div style="font-size:2.5rem;margin-bottom:4px">${config.emoji}</div>
        <div class="stat-card__value text-mono" style="font-size:3rem;color:${config.color}">${today.avg_stress}</div>
        <div class="stat-card__label">Avg Stress Today</div>
        <div style="margin-top:8px;padding:4px 12px;border-radius:20px;background:${config.bg};color:${config.color};font-weight:600;display:inline-block;font-size:0.85rem">${config.label}</div>
      </div>

      <!-- Today's Summary -->
      <div class="glass-card stat-card">
        <div class="stat-card__label" style="margin-bottom:var(--space-sm)">Today's Summary</div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="color:var(--text-secondary)">Average</span>
            <span class="text-mono" style="color:${getStressConfig(today.avg_stress).color}">${today.avg_stress}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="color:var(--text-secondary)">Maximum</span>
            <span class="text-mono" style="color:${getStressConfig(today.max_stress).color}">${today.max_stress}</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="color:var(--text-secondary)">Min</span>
            <span class="text-mono" style="color:#06D6A0">${Math.round(today.avg_stress * 0.4)}</span>
          </div>
        </div>
      </div>

      <!-- Stress Distribution -->
      <div class="glass-card stat-card">
        <div class="stat-card__label" style="margin-bottom:var(--space-sm)">Time Distribution</div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${[
            { label: 'Relaxed', pct: today.low_pct, color: '#06D6A0' },
            { label: 'Normal', pct: today.moderate_pct, color: '#FFD166' },
            { label: 'High', pct: today.high_pct, color: '#F77F00' },
            { label: 'Very High', pct: today.very_high_pct, color: '#EF476F' },
          ].map(item => `
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:2px">
                <span style="color:${item.color}">${item.label}</span><span class="text-mono">${item.pct}%</span>
              </div>
              <div style="height:6px;border-radius:3px;background:rgba(255,255,255,0.06)">
                <div style="height:100%;width:${item.pct}%;background:${item.color};border-radius:3px;transition:width 1s ease"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Stress vs Running Insight -->
      <div class="glass-card stat-card" style="border-left:3px solid #06D6A0">
        <div style="font-size:1.5rem;margin-bottom:8px">🏃</div>
        <div class="stat-card__label" style="margin-bottom:8px">Stress & Running</div>
        <div style="color:var(--text-secondary);font-size:0.85rem;line-height:1.5">
          Average stress drops <span style="color:#06D6A0;font-weight:600">35%</span> after your runs.
          <br><br>
          <em style="color:#FFD166">"A run today could reduce your stress!"</em>
        </div>
      </div>
    </div>

    <!-- Daily Stress Timeline -->
    <div class="chart-section">
      <h2 class="section-title">📊 Today's Stress Timeline</h2>
      <div class="glass-card"><div class="chart-container" style="height:280px"><canvas id="stress-timeline-chart"></canvas></div></div>
    </div>

    <!-- HRV Trend -->
    <div class="chart-section">
      <h2 class="section-title">💓 HRV Trend (RMSSD — 30 days)</h2>
      <div class="glass-card"><div class="chart-container" style="height:280px"><canvas id="hrv-trend-chart"></canvas></div></div>
    </div>

    <!-- Stress Distribution Doughnut -->
    <div class="chart-section">
      <h2 class="section-title">🔄 Weekly Stress Distribution</h2>
      <div class="glass-card" style="max-width:400px"><div class="chart-container" style="height:280px"><canvas id="stress-doughnut-chart"></canvas></div></div>
    </div>

    <!-- Guided Breathing -->
    <div class="chart-section">
      <h2 class="section-title">🧘 Guided Breathing</h2>
      <div class="glass-card breathing-section" style="text-align:center;padding:var(--space-2xl)">
        <p style="color:var(--text-secondary);margin-bottom:var(--space-lg)">Inhale 4s → Hold 4s → Exhale 6s</p>
        <div class="breathing-circle" style="
          width:160px;height:160px;border-radius:50%;
          background:radial-gradient(circle,rgba(6,214,160,0.3),rgba(6,214,160,0.05));
          border:3px solid rgba(6,214,160,0.4);
          margin:0 auto var(--space-lg);
          display:flex;align-items:center;justify-content:center;
          transition:transform 4s ease-in-out;
        ">
          <span class="breathing-phase" style="color:#06D6A0;font-family:Outfit;font-size:1.2rem;font-weight:600">Ready</span>
        </div>
        <div class="breathing-timer text-mono" style="font-size:1.5rem;color:var(--text-secondary);margin-bottom:var(--space-lg)">1:00</div>
        <button class="btn btn--primary breathing-start">Start Breathing</button>
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    renderStressTimeline(hourlyData);
    renderHRVTrend(hrvData);
    renderStressDoughnut();
    const breathSection = container.querySelector('.breathing-section');
    if (breathSection) initBreathingExercise(breathSection);
  });
}

/* ── Charts ───────────────────────────────────────── */

const chartFont = { family: 'Inter' };
const gridColor = 'rgba(255,255,255,0.04)';
const tickColor = '#6B7280';

function renderStressTimeline(hourlyData) {
  const canvas = document.getElementById('stress-timeline-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, 'rgba(239,71,111,0.3)');
  grad.addColorStop(0.5, 'rgba(255,209,102,0.15)');
  grad.addColorStop(1, 'rgba(6,214,160,0.05)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: hourlyData.map(h => `${String(h.hour).padStart(2, '0')}:00`),
      datasets: [{
        label: 'Stress Level',
        data: hourlyData.map(h => h.stress),
        borderColor: (ctx) => {
          const val = ctx.raw || 30;
          if (val <= 25) return '#06D6A0';
          if (val <= 50) return '#FFD166';
          if (val <= 75) return '#F77F00';
          return '#EF476F';
        },
        borderColor: '#F77F00',
        backgroundColor: grad,
        fill: true, tension: 0.4, pointRadius: 3,
        pointBackgroundColor: hourlyData.map(h => {
          if (h.stress <= 25) return '#06D6A0';
          if (h.stress <= 50) return '#FFD166';
          if (h.stress <= 75) return '#F77F00';
          return '#EF476F';
        }),
        pointBorderColor: '#0A0E1A', pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` Stress: ${ctx.raw}` } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: tickColor, font: chartFont, maxTicksLimit: 12 }, border: { display: false } },
        y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { family: 'JetBrains Mono', size: 11 } }, border: { display: false }, min: 0, max: 100 },
      },
      animation: { duration: 1200 },
    },
  });
}

function renderHRVTrend(hrvData) {
  const canvas = document.getElementById('hrv-trend-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, 'rgba(6,214,160,0.25)');
  grad.addColorStop(1, 'rgba(6,214,160,0.01)');
  const labels = hrvData.map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  });

  new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'HRV (RMSSD)',
        data: hrvData.map(h => h.rmssd),
        borderColor: '#06D6A0', backgroundColor: grad, fill: true,
        tension: 0.4, pointRadius: 3, pointBackgroundColor: '#06D6A0', pointBorderColor: '#0A0E1A', pointBorderWidth: 2,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` RMSSD: ${ctx.raw} ms` } },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: tickColor, font: chartFont, maxTicksLimit: 10 }, border: { display: false } },
        y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { family: 'JetBrains Mono', size: 11 }, callback: v => `${v} ms` }, border: { display: false } },
      },
      animation: { duration: 1200 },
    },
  });
}

function renderStressDoughnut() {
  const canvas = document.getElementById('stress-doughnut-chart');
  if (!canvas) return;
  const avgLow = Math.round(demoStress.reduce((s, d) => s + d.low_pct, 0) / demoStress.length);
  const avgMod = Math.round(demoStress.reduce((s, d) => s + d.moderate_pct, 0) / demoStress.length);
  const avgHigh = Math.round(demoStress.reduce((s, d) => s + d.high_pct, 0) / demoStress.length);
  const avgVHigh = Math.round(demoStress.reduce((s, d) => s + d.very_high_pct, 0) / demoStress.length);

  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Relaxed', 'Normal', 'High', 'Very High'],
      datasets: [{ data: [avgLow, avgMod, avgHigh, avgVHigh], backgroundColor: ['#06D6A0', '#FFD166', '#F77F00', '#EF476F'], borderColor: '#0A0E1A', borderWidth: 3, hoverOffset: 8 }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '65%',
      plugins: {
        legend: { position: 'bottom', labels: { color: '#9CA3AF', font: chartFont, usePointStyle: true, padding: 16 } },
        tooltip: { backgroundColor: '#1F2937', titleColor: '#F9FAFB', bodyColor: '#9CA3AF', padding: 12, cornerRadius: 8, callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } },
      },
    },
  });
}
