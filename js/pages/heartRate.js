/**
 * heartRate.js — Heart Rate analysis page
 * Resting HR trend, HR zone distribution, HR vs Pace scatter, max HR trend.
 */
import { Chart, registerables } from 'chart.js';
import { demoRuns, demoDailySummaries } from '../utils/demoData.js';

Chart.register(...registerables);

/* ─── Helpers ──────────────────────────────────────────── */

function fmtPace(sPerKm) {
  if (!sPerKm || sPerKm <= 0) return '--:--';
  const m = Math.floor(sPerKm / 60);
  const s = Math.round(sPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtShortDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const ZONE_COLORS = ['#06D6A0', '#118AB2', '#FFD166', '#F77F00', '#EF476F'];
const ZONE_LABELS = ['Zone 1 (Recovery)', 'Zone 2 (Aerobic)', 'Zone 3 (Tempo)', 'Zone 4 (Threshold)', 'Zone 5 (Max)'];

const CHART_DEFAULTS = {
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
    },
  },
  scales: {
    x: {
      grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
      ticks: { color: '#9CA3AF', font: { family: 'Inter', size: 11 } },
      border: { display: false },
    },
    y: {
      grid: { color: 'rgba(255,255,255,0.05)', drawBorder: false },
      ticks: { color: '#9CA3AF', font: { family: 'JetBrains Mono', size: 11 } },
      border: { display: false },
    },
  },
  animation: { duration: 1200, easing: 'easeOutQuart' },
};

/* ─── Chart Builders ───────────────────────────────────── */

function buildRestingHRChart(canvas) {
  const data = [...demoDailySummaries].reverse();
  const labels = data.map(d => fmtShortDate(d.date));
  const values = data.map(d => d.resting_heart_rate);
  const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, 'rgba(239,71,111,0.25)');
  gradient.addColorStop(1, 'rgba(239,71,111,0.02)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Resting HR',
        data: values,
        borderColor: '#EF476F',
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#EF476F',
        pointBorderColor: '#0A0E1A',
        pointBorderWidth: 2,
        pointHoverRadius: 7,
      }, {
        label: 'Average',
        data: Array(values.length).fill(avg),
        borderColor: 'rgba(239,71,111,0.3)',
        borderDash: [5, 5],
        borderWidth: 1,
        pointRadius: 0,
        fill: false,
      }],
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: { label: (ctx) => ` ${ctx.parsed.y} bpm` },
        },
      },
      scales: {
        ...CHART_DEFAULTS.scales,
        y: {
          ...CHART_DEFAULTS.scales.y,
          ticks: { ...CHART_DEFAULTS.scales.y.ticks, callback: v => `${v} bpm` },
          suggestedMin: Math.min(...values) - 5,
          suggestedMax: Math.max(...values) + 5,
        },
      },
    },
  });
}

function buildZoneChart(canvas) {
  const maxHR = 190;
  const distribution = { z1: 0, z2: 0, z3: 0, z4: 0, z5: 0 };

  demoRuns.forEach(run => {
    if (!run.avg_heart_rate) return;
    const pct = (run.avg_heart_rate / maxHR) * 100;
    let zone;
    if (pct < 60) zone = 'z1';
    else if (pct < 70) zone = 'z2';
    else if (pct < 80) zone = 'z3';
    else if (pct < 90) zone = 'z4';
    else zone = 'z5';
    distribution[zone]++;
  });

  const total = Object.values(distribution).reduce((a, b) => a + b, 0) || 1;
  const pcts = Object.values(distribution).map(v => Math.round((v / total) * 100));

  return new Chart(canvas.getContext('2d'), {
    type: 'doughnut',
    data: {
      labels: ZONE_LABELS,
      datasets: [{
        data: pcts,
        backgroundColor: ZONE_COLORS,
        borderColor: '#0A0E1A',
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '68%',
      plugins: {
        legend: { display: false },
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%` },
        },
      },
      animation: { duration: 1200, easing: 'easeOutQuart' },
    },
  });
}

function buildHRvsPaceChart(canvas) {
  const points = demoRuns
    .filter(r => r.avg_heart_rate && r.avg_pace_s_per_km)
    .map(r => ({ x: r.avg_heart_rate, y: r.avg_pace_s_per_km / 60 }));

  return new Chart(canvas.getContext('2d'), {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'HR vs Pace',
        data: points,
        backgroundColor: 'rgba(17,138,178,0.7)',
        borderColor: '#118AB2',
        borderWidth: 2,
        pointRadius: 8,
        pointHoverRadius: 12,
        pointHoverBackgroundColor: '#118AB2',
      }],
    },
    options: {
      ...CHART_DEFAULTS,
      scales: {
        x: {
          ...CHART_DEFAULTS.scales.x,
          title: { display: true, text: 'Avg Heart Rate (bpm)', color: '#9CA3AF', font: { family: 'Inter', size: 12 } },
        },
        y: {
          ...CHART_DEFAULTS.scales.y,
          title: { display: true, text: 'Pace (min/km)', color: '#9CA3AF', font: { family: 'Inter', size: 12 } },
          reverse: true,
          ticks: {
            ...CHART_DEFAULTS.scales.y.ticks,
            callback: v => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`,
          },
        },
      },
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: {
            label: (ctx) => {
              const pace = ctx.parsed.y;
              const hr = ctx.parsed.x;
              return ` HR: ${hr} bpm | Pace: ${Math.floor(pace)}:${String(Math.round((pace % 1) * 60)).padStart(2, '0')}/km`;
            },
          },
        },
      },
    },
  });
}

function buildMaxHRChart(canvas) {
  const sorted = [...demoRuns].sort((a, b) => new Date(a.started_at) - new Date(b.started_at));
  const labels = sorted.map(r => fmtShortDate(r.started_at));
  const values = sorted.map(r => r.avg_heart_rate + Math.round(Math.random() * 15 + 10));

  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 280);
  gradient.addColorStop(0, 'rgba(247,127,0,0.2)');
  gradient.addColorStop(1, 'rgba(247,127,0,0.01)');

  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Max HR',
        data: values,
        borderColor: '#F77F00',
        backgroundColor: gradient,
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#F77F00',
        pointBorderColor: '#0A0E1A',
        pointBorderWidth: 2,
      }],
    },
    options: {
      ...CHART_DEFAULTS,
      plugins: {
        ...CHART_DEFAULTS.plugins,
        tooltip: {
          ...CHART_DEFAULTS.plugins.tooltip,
          callbacks: { label: (ctx) => ` Max HR: ${ctx.parsed.y} bpm` },
        },
      },
      scales: {
        ...CHART_DEFAULTS.scales,
        y: {
          ...CHART_DEFAULTS.scales.y,
          ticks: { ...CHART_DEFAULTS.scales.y.ticks, callback: v => `${v} bpm` },
        },
      },
    },
  });
}

/* ─── Main Render ──────────────────────────────────────── */

export async function renderHeartRate() {
  const container = document.getElementById('main-content');
  if (!container) return;

  const avgResting = Math.round(demoDailySummaries.reduce((s, d) => s + d.resting_heart_rate, 0) / demoDailySummaries.length);
  const minResting = Math.min(...demoDailySummaries.map(d => d.resting_heart_rate));
  const maxResting = Math.max(...demoDailySummaries.map(d => d.resting_heart_rate));

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-header__title">Heart Rate</h1>
        <p class="page-header__subtitle">Monitor your cardiovascular health & training zones</p>
      </div>
    </div>

    <!-- Summary Cards -->
    <div class="stat-grid" style="margin-bottom:var(--space-6)">
      <div class="glass-card stat-card">
        <div class="stat-card__label">Avg Resting HR</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-danger)">${avgResting}</span>
          <span class="stat-card__unit">bpm</span>
        </div>
        <div class="stat-card__subtitle" style="font-size:var(--text-xs);color:var(--text-tertiary)">Last 14 days</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Lowest Resting HR</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-primary)">${minResting}</span>
          <span class="stat-card__unit">bpm</span>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Highest Resting HR</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-warning)">${maxResting}</span>
          <span class="stat-card__unit">bpm</span>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Max HR (estimated)</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-orange)">190</span>
          <span class="stat-card__unit">bpm</span>
        </div>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid-2" style="margin-bottom:var(--space-6)">
      <!-- Resting HR Trend -->
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">❤️ Resting Heart Rate</div>
            <div class="chart-header__subtitle">Daily trend — last 14 days</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="hr-resting-chart"></canvas></div>
      </div>

      <!-- Zone Distribution -->
      <div class="chart-card hr-zones">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">🎯 HR Zone Distribution</div>
            <div class="chart-header__subtitle">Aggregate from all runs</div>
          </div>
        </div>
        <div class="chart-wrapper" style="max-width:280px;margin:0 auto;height:280px"><canvas id="hr-zone-chart"></canvas></div>
        <div class="chart-legend zones" style="justify-content:center;margin-top:var(--space-4)">
          ${ZONE_LABELS.map((label, i) => `
            <div class="chart-legend__item">
              <span class="chart-legend__color" style="background:${ZONE_COLORS[i]}"></span>
              <span class="chart-legend__label">${label.split('(')[0].trim()}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <!-- HR vs Pace -->
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">📊 Heart Rate vs Pace</div>
            <div class="chart-header__subtitle">Each dot represents a run</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="hr-pace-chart"></canvas></div>
      </div>

      <!-- Max HR Trend -->
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-header__left">
            <div class="chart-header__title">⚡ Max Heart Rate Trend</div>
            <div class="chart-header__subtitle">Peak HR per run</div>
          </div>
        </div>
        <div class="chart-wrapper"><canvas id="hr-max-chart"></canvas></div>
      </div>
    </div>
  `;

  requestAnimationFrame(() => {
    const c1 = document.getElementById('hr-resting-chart');
    const c2 = document.getElementById('hr-zone-chart');
    const c3 = document.getElementById('hr-pace-chart');
    const c4 = document.getElementById('hr-max-chart');
    if (c1) buildRestingHRChart(c1);
    if (c2) buildZoneChart(c2);
    if (c3) buildHRvsPaceChart(c3);
    if (c4) buildMaxHRChart(c4);
  });
}
