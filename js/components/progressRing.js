/**
 * progressRing.js — SVG circular progress indicator
 */

/**
 * @param {Object} props
 * @param {number} props.current  - Current value
 * @param {number} props.max      - Maximum value
 * @param {number} [props.size=80]
 * @param {number} [props.strokeWidth=6]
 * @param {string} [props.color='#06D6A0']
 * @param {string} [props.label]   - Center text (defaults to percentage)
 * @param {string} [props.sublabel]
 * @returns {HTMLElement}
 */
export function createProgressRing(props) {
  const {
    current = 0,
    max = 100,
    size = 80,
    strokeWidth = 6,
    color = '#06D6A0',
    label,
    sublabel,
  } = props;

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(current / max, 1);
  const offset = circumference * (1 - pct);

  const wrapper = document.createElement('div');
  wrapper.className = 'progress-ring';
  wrapper.style.width = `${size}px`;
  wrapper.style.height = `${size}px`;

  const displayLabel = label ?? `${Math.round(pct * 100)}%`;
  const fontSize = size <= 60 ? '0.75rem' : size <= 90 ? '0.95rem' : '1.15rem';

  wrapper.innerHTML = `
    <svg class="progress-ring__svg" width="${size}" height="${size}">
      <circle class="progress-ring__track"
        cx="${size / 2}" cy="${size / 2}" r="${radius}"
        stroke-width="${strokeWidth}" />
      <circle class="progress-ring__fill"
        cx="${size / 2}" cy="${size / 2}" r="${radius}"
        stroke="${color}"
        stroke-width="${strokeWidth}"
        stroke-dasharray="${circumference}"
        stroke-dashoffset="${circumference}"
        data-target-offset="${offset}" />
    </svg>
    <div class="progress-ring__center">
      <span class="progress-ring__label" style="font-size:${fontSize};color:${color}">${displayLabel}</span>
      ${sublabel ? `<span class="progress-ring__sublabel">${sublabel}</span>` : ''}
    </div>
  `;

  // Animate on mount — use requestAnimationFrame so the browser paints the initial state first
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const fillCircle = wrapper.querySelector('.progress-ring__fill');
      if (fillCircle) {
        fillCircle.style.strokeDashoffset = offset;
      }
    });
  });

  return wrapper;
}
