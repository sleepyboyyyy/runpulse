/**
 * trainingLog.js — Training Log page
 * Run history list with filters, sort, run detail modal, and manual log form.
 */
import { Chart, registerables } from 'chart.js';
import { demoRuns } from '../utils/demoData.js';
import { formatPace, formatDuration } from '../utils/calculations.js';
import { openModal, closeModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';

Chart.register(...registerables);

/* ─── Helpers ──────────────────────────────────────────── */

const FEELINGS = [
  { value: 1, emoji: '😫', label: 'Terrible' },
  { value: 2, emoji: '😕', label: 'Bad' },
  { value: 3, emoji: '😐', label: 'OK' },
  { value: 4, emoji: '😊', label: 'Good' },
  { value: 5, emoji: '🔥', label: 'Amazing' },
];

const TYPE_TAGS = {
  easy_run:  { label: 'Easy',     class: 'tag-easy' },
  tempo:     { label: 'Tempo',    class: 'tag-tempo' },
  interval:  { label: 'Interval', class: 'tag-interval' },
  long_run:  { label: 'Long Run', class: 'tag-long' },
  recovery:  { label: 'Recovery', class: 'tag-recovery' },
  race:      { label: 'Race',     class: 'tag-race' },
  trail:     { label: 'Trail',    class: 'tag-easy' },
  fartlek:   { label: 'Fartlek',  class: 'tag-tempo' },
};

function fmtPace(sPerKm) {
  if (!sPerKm || sPerKm <= 0) return '--:--';
  const m = Math.floor(sPerKm / 60);
  const s = Math.round(sPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtDuration(sec) {
  if (!sec || sec <= 0) return '0:00';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function fmtDateFull(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
}

function relativeDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffDays = Math.floor((now - date) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return fmtDate(dateStr);
}

function feelingEmoji(val) {
  return FEELINGS.find(f => f.value === val)?.emoji || '';
}

function getTypeTag(type) {
  return TYPE_TAGS[type] || { label: type?.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) || 'Run', class: 'tag-easy' };
}

function getHRZoneForBpm(bpm, maxHR = 190) {
  const pct = (bpm / maxHR) * 100;
  if (pct < 60) return 1;
  if (pct < 70) return 2;
  if (pct < 80) return 3;
  if (pct < 90) return 4;
  return 5;
}

/* ─── State ────────────────────────────────────────────── */

let filterPeriod = 'all';
let filterType = 'all';
let sortBy = 'date';

/* ─── Filtering & Sorting ──────────────────────────────── */

function getFilteredRuns() {
  let runs = [...demoRuns];

  // Period filter
  if (filterPeriod !== 'all') {
    const days = { week: 7, month: 30, '3mo': 90 }[filterPeriod] || 9999;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    runs = runs.filter(r => new Date(r.started_at) >= cutoff);
  }

  // Type filter
  if (filterType !== 'all') {
    runs = runs.filter(r => r.exercise_type === filterType);
  }

  // Sort
  runs.sort((a, b) => {
    if (sortBy === 'date') return new Date(b.started_at) - new Date(a.started_at);
    if (sortBy === 'distance') return b.distance_m - a.distance_m;
    if (sortBy === 'pace') return a.avg_pace_s_per_km - b.avg_pace_s_per_km;
    return 0;
  });

  return runs;
}

/* ─── Run Detail Modal ─────────────────────────────────── */

function openRunDetail(run) {
  const maxHR = 190;
  const zone = getHRZoneForBpm(run.avg_heart_rate, maxHR);

  // Simulate HR zone distribution based on avg HR
  const baseZone = zone;
  const dist = { z1: 0, z2: 0, z3: 0, z4: 0, z5: 0 };
  dist[`z${baseZone}`] = 45;
  if (baseZone > 1) dist[`z${baseZone - 1}`] = 25;
  if (baseZone < 5) dist[`z${baseZone + 1}`] = 20;
  const remaining = 100 - Object.values(dist).reduce((a, b) => a + b, 0);
  dist.z1 += remaining;

  const zoneColors = ['#06D6A0', '#118AB2', '#FFD166', '#F77F00', '#EF476F'];
  const zoneLabels = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5'];

  const tag = getTypeTag(run.exercise_type);

  const content = document.createElement('div');
  content.className = 'run-detail';
  content.innerHTML = `
    <div class="run-detail__header">
      <div class="run-detail__date">${fmtDateFull(run.started_at)}</div>
      <span class="tag ${tag.class}">${tag.label}</span>
    </div>

    <div class="run-detail__stats-grid">
      <div class="run-detail__stat">
        <div class="run-detail__stat-value" style="color:var(--accent-primary)">${(run.distance_m / 1000).toFixed(2)}</div>
        <div class="run-detail__stat-unit">km</div>
        <div class="run-detail__stat-label">Distance</div>
      </div>
      <div class="run-detail__stat">
        <div class="run-detail__stat-value" style="color:var(--accent-secondary)">${fmtDuration(run.duration_s)}</div>
        <div class="run-detail__stat-unit"></div>
        <div class="run-detail__stat-label">Duration</div>
      </div>
      <div class="run-detail__stat">
        <div class="run-detail__stat-value" style="color:var(--accent-warning)">${fmtPace(run.avg_pace_s_per_km)}</div>
        <div class="run-detail__stat-unit">/km</div>
        <div class="run-detail__stat-label">Pace</div>
      </div>
      <div class="run-detail__stat">
        <div class="run-detail__stat-value" style="color:var(--accent-danger)">${run.avg_heart_rate}</div>
        <div class="run-detail__stat-unit">bpm</div>
        <div class="run-detail__stat-label">Avg HR</div>
      </div>
    </div>

    ${run.calories ? `
    <div class="run-detail__meta">
      <span>🔥 ${run.calories} kcal</span>
      ${run.feeling ? `<span>${feelingEmoji(run.feeling)} Feeling: ${FEELINGS.find(f => f.value === run.feeling)?.label || ''}</span>` : ''}
    </div>` : ''}

    ${run.notes ? `<div class="run-detail__notes"><strong>Notes:</strong> ${run.notes}</div>` : ''}

    <div class="run-detail__section-title">HR Zone Distribution</div>
    <div class="run-detail__zone-bar-wrap">
      <div class="run-detail__zone-bar">
        ${Object.entries(dist).map(([z, pct], i) =>
          pct > 0 ? `<div class="run-detail__zone-segment" style="width:${pct}%;background:${zoneColors[i]}" title="${zoneLabels[i]}: ${pct}%"></div>` : ''
        ).join('')}
      </div>
      <div class="run-detail__zone-legend">
        ${zoneLabels.map((label, i) => `
          <div class="run-detail__zone-legend-item">
            <span class="run-detail__zone-dot" style="background:${zoneColors[i]}"></span>
            <span>${label}</span>
            <span class="text-mono" style="color:${zoneColors[i]}">${Object.values(dist)[i]}%</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  openModal({ title: `${tag.label} — ${relativeDate(run.started_at)}`, content, size: 'lg' });
}

/* ─── Manual Log Modal ─────────────────────────────────── */

function openLogRunModal() {
  const content = document.createElement('div');
  content.className = 'log-run-form';
  content.innerHTML = `
    <form id="log-run-form" class="log-run-form__grid">
      <div class="form-group">
        <label class="form-label">Date</label>
        <input type="date" class="form-input" id="log-date" value="${new Date().toISOString().split('T')[0]}" required>
      </div>

      <div class="form-group">
        <label class="form-label">Distance (km)</label>
        <input type="number" class="form-input" id="log-distance" placeholder="5.0" step="0.01" min="0" required>
      </div>

      <div class="form-group">
        <label class="form-label">Duration (mm:ss)</label>
        <input type="text" class="form-input" id="log-duration" placeholder="25:30" pattern="[0-9]+:[0-5][0-9]" required>
      </div>

      <div class="form-group">
        <label class="form-label">Avg Heart Rate</label>
        <input type="number" class="form-input" id="log-hr" placeholder="150" min="60" max="220">
      </div>

      <div class="form-group">
        <label class="form-label">Type</label>
        <select class="form-select" id="log-type">
          <option value="easy_run">Easy Run</option>
          <option value="tempo">Tempo</option>
          <option value="interval">Interval</option>
          <option value="long_run">Long Run</option>
          <option value="recovery">Recovery</option>
          <option value="race">Race</option>
          <option value="trail">Trail</option>
          <option value="fartlek">Fartlek</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label">Feeling</label>
        <div class="feeling-picker" id="feeling-picker">
          ${FEELINGS.map(f => `
            <button type="button" class="feeling-picker__btn ${f.value === 3 ? 'active' : ''}" data-value="${f.value}" title="${f.label}">
              ${f.emoji}
            </button>
          `).join('')}
        </div>
        <input type="hidden" id="log-feeling" value="3">
      </div>

      <div class="form-group col-span-full">
        <label class="form-label">Notes</label>
        <textarea class="form-textarea" id="log-notes" rows="3" placeholder="How did it feel?"></textarea>
      </div>

      <div class="log-run-form__pace-preview" id="pace-preview">
        <span class="pace-preview__label">Calculated Pace</span>
        <span class="pace-preview__value" id="pace-value">--:--/km</span>
      </div>

      <div class="form-group col-span-full">
        <button type="submit" class="btn btn-primary w-full">Save Run</button>
      </div>
    </form>
  `;

  openModal({ title: '📝 Log a Run', content, size: 'lg' });

  // Setup feeling picker
  requestAnimationFrame(() => {
    const picker = document.getElementById('feeling-picker');
    const feelingInput = document.getElementById('log-feeling');
    if (picker) {
      picker.querySelectorAll('.feeling-picker__btn').forEach(btn => {
        btn.addEventListener('click', () => {
          picker.querySelectorAll('.feeling-picker__btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          feelingInput.value = btn.dataset.value;
        });
      });
    }

    // Auto-calculate pace
    const distInput = document.getElementById('log-distance');
    const durInput = document.getElementById('log-duration');
    const paceEl = document.getElementById('pace-value');

    function updatePace() {
      const dist = parseFloat(distInput?.value);
      const durStr = durInput?.value || '';
      const parts = durStr.split(':');
      if (parts.length === 2 && dist > 0) {
        const totalSec = parseInt(parts[0]) * 60 + parseInt(parts[1]);
        if (totalSec > 0) {
          const paceS = totalSec / dist;
          if (paceEl) paceEl.textContent = fmtPace(paceS) + '/km';
          return;
        }
      }
      if (paceEl) paceEl.textContent = '--:--/km';
    }

    distInput?.addEventListener('input', updatePace);
    durInput?.addEventListener('input', updatePace);

    // Submit form
    const form = document.getElementById('log-run-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast({ message: 'Run logged successfully! 🎉', type: 'success' });
      closeModal();
    });
  });
}

/* ─── Render Run Card ──────────────────────────────────── */

function renderRunItem(run) {
  const tag = getTypeTag(run.exercise_type);
  const card = document.createElement('div');
  card.className = 'glass-card glass-card--interactive training-run-card';
  card.id = `training-card-${run.id}`;

  card.innerHTML = `
    <div class="training-run-card__left">
      <div class="training-run-card__date">${relativeDate(run.started_at)}</div>
      <div class="training-run-card__title">${(run.distance_m / 1000).toFixed(2)} km</div>
      <div class="training-run-card__meta">
        <span class="tag ${tag.class}">${tag.label}</span>
        ${run.feeling ? `<span class="training-run-card__feeling">${feelingEmoji(run.feeling)}</span>` : ''}
      </div>
    </div>
    <div class="training-run-card__stats">
      <div class="training-run-card__stat">
        <div class="training-run-card__stat-value">${fmtDuration(run.duration_s)}</div>
        <div class="training-run-card__stat-label">Duration</div>
      </div>
      <div class="training-run-card__stat">
        <div class="training-run-card__stat-value">${fmtPace(run.avg_pace_s_per_km)}</div>
        <div class="training-run-card__stat-label">Pace</div>
      </div>
      <div class="training-run-card__stat">
        <div class="training-run-card__stat-value">${run.avg_heart_rate}<small style="font-size:0.65em;color:var(--text-tertiary)"> bpm</small></div>
        <div class="training-run-card__stat-label">Avg HR</div>
      </div>
    </div>
    <div class="training-run-card__chevron">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </div>
  `;

  card.addEventListener('click', () => openRunDetail(run));
  return card;
}

/* ─── Main Render ──────────────────────────────────────── */

export async function renderTrainingLog() {
  const container = document.getElementById('main-content');
  if (!container) return;

  function renderList() {
    const listEl = document.getElementById('training-runs-list');
    const countEl = document.getElementById('training-count');
    if (!listEl) return;

    const runs = getFilteredRuns();
    listEl.innerHTML = '';

    if (runs.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">🏃</div>
          <div class="empty-state__title">No runs found</div>
          <div class="empty-state__desc">Try adjusting your filters or log a new run.</div>
        </div>
      `;
    } else {
      runs.forEach((run, i) => {
        const card = renderRunItem(run);
        card.style.animationDelay = `${i * 60}ms`;
        card.classList.add('fade-in-up');
        listEl.appendChild(card);
      });
    }

    if (countEl) countEl.textContent = `${runs.length} run${runs.length !== 1 ? 's' : ''}`;
  }

  // Total stats
  const totalKm = demoRuns.reduce((s, r) => s + r.distance_m, 0) / 1000;
  const totalDur = demoRuns.reduce((s, r) => s + r.duration_s, 0);
  const avgPace = totalDur / totalKm;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-header__title">Training Log</h1>
        <p class="page-header__subtitle">Track every run, build consistency</p>
      </div>
      <div class="page-header__actions">
        <button id="log-run-btn" class="btn btn-primary">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Log Run
        </button>
      </div>
    </div>

    <!-- Summary Stats -->
    <div class="training-summary stat-grid" style="margin-bottom:var(--space-6)">
      <div class="glass-card stat-card">
        <div class="stat-card__label">Total Runs</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-primary)">${demoRuns.length}</span>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Total Distance</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-secondary)">${totalKm.toFixed(1)}</span>
          <span class="stat-card__unit">km</span>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Total Time</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-warning)">${fmtDuration(totalDur)}</span>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__label">Avg Pace</div>
        <div class="stat-card__value-row">
          <span class="stat-card__value" style="color:var(--accent-danger)">${fmtPace(avgPace)}</span>
          <span class="stat-card__unit">/km</span>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="glass-card training-filter-bar" style="margin-bottom:var(--space-6)">
      <div class="training-filter-bar__group">
        <label class="form-label" style="margin-bottom:0">Period</label>
        <div class="period-selector" id="period-selector">
          <button class="period-selector__btn active" data-period="all">All</button>
          <button class="period-selector__btn" data-period="week">Week</button>
          <button class="period-selector__btn" data-period="month">Month</button>
          <button class="period-selector__btn" data-period="3mo">3 Mo</button>
        </div>
      </div>
      <div class="training-filter-bar__group">
        <label class="form-label" style="margin-bottom:0">Type</label>
        <select class="form-select" id="type-filter" style="min-width:140px">
          <option value="all">All Types</option>
          <option value="easy_run">Easy</option>
          <option value="tempo">Tempo</option>
          <option value="interval">Interval</option>
          <option value="long_run">Long Run</option>
          <option value="recovery">Recovery</option>
        </select>
      </div>
      <div class="training-filter-bar__group">
        <label class="form-label" style="margin-bottom:0">Sort</label>
        <select class="form-select" id="sort-filter" style="min-width:140px">
          <option value="date">Date (newest)</option>
          <option value="distance">Distance</option>
          <option value="pace">Pace (fastest)</option>
        </select>
      </div>
      <div class="training-filter-bar__count" id="training-count">${demoRuns.length} runs</div>
    </div>

    <!-- Run List -->
    <div class="training-runs-list" id="training-runs-list"></div>
  `;

  // Event listeners
  document.getElementById('log-run-btn')?.addEventListener('click', openLogRunModal);

  document.getElementById('period-selector')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.period-selector__btn');
    if (!btn) return;
    document.querySelectorAll('#period-selector .period-selector__btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterPeriod = btn.dataset.period;
    renderList();
  });

  document.getElementById('type-filter')?.addEventListener('change', (e) => {
    filterType = e.target.value;
    renderList();
  });

  document.getElementById('sort-filter')?.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderList();
  });

  renderList();
}
