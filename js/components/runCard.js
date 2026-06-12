/**
 * runCard.js — Run entry card for recent runs list
 */
import { navigate } from '../router.js';

/**
 * Format seconds to mm:ss pace string.
 */
function formatPace(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return '--:--';
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.round(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format seconds to h:mm:ss or mm:ss duration string.
 */
function formatDuration(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return '--:--';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.round(totalSeconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Format metres to km string.
 */
function formatDistance(metres) {
  if (!metres) return '0.0';
  return (metres / 1000).toFixed(2);
}

/**
 * Relative date string.
 */
function relativeDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 14) return '1 week ago';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Map exercise type to an emoji & color.
 */
function getTypeStyle(type) {
  const map = {
    running:     { emoji: '🏃', bg: 'rgba(6,214,160,0.12)', color: '#06D6A0' },
    easy_run:    { emoji: '🏃', bg: 'rgba(6,214,160,0.12)', color: '#06D6A0' },
    long_run:    { emoji: '🏃‍♂️', bg: 'rgba(17,138,178,0.12)', color: '#118AB2' },
    tempo:       { emoji: '⚡', bg: 'rgba(255,209,102,0.12)', color: '#FFD166' },
    interval:    { emoji: '🔥', bg: 'rgba(247,127,0,0.12)', color: '#F77F00' },
    race:        { emoji: '🏆', bg: 'rgba(239,71,111,0.12)', color: '#EF476F' },
    trail:       { emoji: '⛰️', bg: 'rgba(139,92,246,0.12)', color: '#8B5CF6' },
    recovery:    { emoji: '🧘', bg: 'rgba(6,214,160,0.08)', color: '#06D6A0' },
    treadmill:   { emoji: '🏋️', bg: 'rgba(255,209,102,0.12)', color: '#FFD166' },
    fartlek:     { emoji: '💨', bg: 'rgba(17,138,178,0.12)', color: '#118AB2' },
  };
  return map[type] || map.running;
}

/**
 * Feeling number to emoji.
 */
function feelingEmoji(feeling) {
  const emojis = { 1: '😫', 2: '😓', 3: '😐', 4: '😊', 5: '🤩' };
  return emojis[feeling] || '';
}

/**
 * @param {Object} run        - Run data object
 * @param {Object} [options]
 * @param {boolean} [options.showShare=true]
 * @returns {HTMLElement}
 */
export function createRunCard(run, options = {}) {
  const { showShare = true } = options;
  const style = getTypeStyle(run.exercise_type);

  const card = document.createElement('div');
  card.className = 'glass-card glass-card--interactive run-card';
  card.id = `run-card-${run.id}`;

  card.innerHTML = `
    <div class="run-card__type-badge" style="background:${style.bg}">
      ${style.emoji}
    </div>
    <div class="run-card__main">
      <div class="run-card__top">
        <span class="run-card__title">${run.exercise_type ? run.exercise_type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Run'}</span>
        <span class="run-card__date">${relativeDate(run.started_at)}</span>
      </div>
      <div class="run-card__stats">
        <div class="run-card__stat">
          <span class="run-card__stat-value">${formatDistance(run.distance_m)} km</span>
          <span class="run-card__stat-label">Distance</span>
        </div>
        <div class="run-card__stat">
          <span class="run-card__stat-value">${formatDuration(run.duration_s)}</span>
          <span class="run-card__stat-label">Duration</span>
        </div>
        <div class="run-card__stat">
          <span class="run-card__stat-value">${formatPace(run.avg_pace_s_per_km)}</span>
          <span class="run-card__stat-label">Pace</span>
        </div>
        ${run.avg_heart_rate ? `
        <div class="run-card__stat">
          <span class="run-card__stat-value">${run.avg_heart_rate} <small style="font-size:0.65rem;color:var(--text-muted)">bpm</small></span>
          <span class="run-card__stat-label">Avg HR</span>
        </div>` : ''}
      </div>
    </div>
    ${run.feeling ? `<div class="run-card__feeling">${feelingEmoji(run.feeling)}</div>` : ''}
    ${showShare ? `
      <div class="run-card__actions">
        <button class="run-card__share-btn" title="Share to Instagram" data-run-id="${run.id}">📸</button>
      </div>
    ` : ''}
    <div class="run-card__chevron">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
    </div>
  `;

  // Click to navigate to run detail
  card.addEventListener('click', (e) => {
    if (e.target.closest('.run-card__share-btn')) return;
    navigate('run-detail', { runId: run.id });
  });

  // Share button handler (placeholder — will use html-to-image)
  const shareBtn = card.querySelector('.run-card__share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      console.log('[RunCard] Share run:', run.id);
      // TODO: Integrate html-to-image IG story export
    });
  }

  return card;
}
