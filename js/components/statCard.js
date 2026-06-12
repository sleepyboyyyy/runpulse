/**
 * statCard.js — Stat card with animated counter + optional progress ring
 */
import { createProgressRing } from './progressRing.js';

/**
 * Animate a number counting up from 0 to `target`.
 */
function animateCounter(el, target, duration = 1500, decimals = 0) {
  const start = performance.now();
  const step = (now) => {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out quad
    const eased = 1 - (1 - progress) * (1 - progress);
    const value = eased * target;
    el.textContent = decimals > 0 ? value.toFixed(decimals) : Math.round(value);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * @param {Object} props
 * @param {string} props.id
 * @param {string} props.label
 * @param {number|string} props.value
 * @param {string} [props.unit]
 * @param {string} [props.icon]          - SVG string
 * @param {'up'|'down'|'none'} [props.trend]
 * @param {string} [props.trendValue]    - e.g. "+3.2%"
 * @param {string} [props.color='#06D6A0']
 * @param {string} [props.subtitle]
 * @param {boolean} [props.trendUpIsGood=true]
 * @param {Object} [props.progressRing]  - { current, max }
 * @param {string} [props.extraClass]    - Additional class for special animations
 * @returns {HTMLElement}
 */
export function createStatCard(props) {
  const {
    id,
    label,
    value,
    unit = '',
    icon = '',
    trend = 'none',
    trendValue = '',
    color = '#06D6A0',
    subtitle = '',
    trendUpIsGood = true,
    progressRing,
    extraClass = '',
  } = props;

  const card = document.createElement('div');
  card.id = id;
  card.className = `glass-card glass-card--interactive stat-card ${extraClass}`;

  // Determine trend class
  let trendClass = 'stat-card__trend--neutral';
  if (trend === 'up') {
    trendClass = trendUpIsGood ? 'stat-card__trend--up-good' : 'stat-card__trend--up-bad';
  } else if (trend === 'down') {
    trendClass = trendUpIsGood ? 'stat-card__trend--down-bad' : 'stat-card__trend--down-good';
  }

  const trendArrow = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';

  const iconBg = `${color}18`; // 10% opacity hex

  card.innerHTML = `
    <div class="stat-card__glow" style="background:${color}"></div>
    <div class="stat-card__header">
      <div>
        <div class="stat-card__label">${label}</div>
      </div>
      ${icon ? `<div class="stat-card__icon-wrap" style="background:${iconBg};color:${color}">${icon}</div>` : ''}
    </div>
    <div id="${id}-ring-area"></div>
    <div class="stat-card__value-row">
      <span class="stat-card__value" data-target="${value}" style="color:${color}">0</span>
      ${unit ? `<span class="stat-card__unit">${unit}</span>` : ''}
    </div>
    ${trend !== 'none' ? `
      <div class="stat-card__trend ${trendClass}">
        ${trendArrow} ${trendValue}
      </div>
    ` : ''}
    ${subtitle ? `<div class="stat-card__subtitle">${subtitle}</div>` : ''}
  `;

  // Insert progress ring if provided
  if (progressRing) {
    const ringArea = card.querySelector(`#${id}-ring-area`);
    const ring = createProgressRing({
      current: progressRing.current,
      max: progressRing.max,
      size: 68,
      strokeWidth: 5,
      color,
      label: `${Math.round((progressRing.current / progressRing.max) * 100)}%`,
      sublabel: 'of goal',
    });
    const container = document.createElement('div');
    container.className = 'stat-card__ring-container';
    container.appendChild(ring);
    ringArea.appendChild(container);
  }

  // Animate counter on mount
  requestAnimationFrame(() => {
    const valueEl = card.querySelector('.stat-card__value');
    const target = parseFloat(value);
    if (!isNaN(target)) {
      const hasDecimal = String(value).includes('.');
      animateCounter(valueEl, target, 1500, hasDecimal ? 1 : 0);
    } else {
      valueEl.textContent = value;
    }
  });

  return card;
}
