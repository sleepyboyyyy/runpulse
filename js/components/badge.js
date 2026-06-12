/**
 * badge.js — Achievement badge component
 */

/**
 * @param {Object} props
 * @param {string} props.emoji
 * @param {string} props.name
 * @param {string} props.description
 * @param {boolean} props.unlocked
 * @param {string} [props.unlockedAt]
 * @returns {HTMLElement}
 */
export function createBadge(props) {
  const { emoji, name, description, unlocked, unlockedAt } = props;

  const el = document.createElement('div');
  el.className = `glass-card badge ${unlocked ? 'badge--unlocked' : 'badge--locked'}`;

  el.innerHTML = `
    <div class="badge__icon">${emoji}</div>
    <div class="badge__name">${name}</div>
    <div class="badge__desc">${unlocked ? description : '???'}</div>
    ${unlocked && unlockedAt ? `<div class="badge__desc" style="margin-top:4px;color:var(--clr-primary);font-size:0.65rem">${new Date(unlockedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</div>` : ''}
  `;

  return el;
}
