/**
 * toast.js — Stackable toast notifications
 */

const ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
};

/**
 * Show a toast notification.
 * @param {Object} opts
 * @param {string} opts.message
 * @param {'success'|'error'|'info'|'warning'} [opts.type='info']
 * @param {number} [opts.duration=3000] - Auto-dismiss ms
 */
export function showToast({ message, type = 'info', duration = 3000 } = {}) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <span class="toast__icon">${ICONS[type] || ICONS.info}</span>
    <span class="toast__message">${message}</span>
  `;

  container.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });
  });

  // Auto dismiss
  const timer = setTimeout(() => dismiss(), duration);

  function dismiss() {
    clearTimeout(timer);
    toast.classList.remove('is-visible');
    setTimeout(() => toast.remove(), 350);
  }

  // Click to dismiss
  toast.addEventListener('click', dismiss);
}
