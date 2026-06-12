/**
 * modal.js — Reusable modal dialog
 */

let activeBackdrop = null;

/**
 * Open a modal.
 * @param {Object} opts
 * @param {string} opts.title
 * @param {string|HTMLElement} opts.content - HTML string or DOM element
 * @param {'sm'|'md'|'lg'|'xl'} [opts.size='md']
 * @param {Function} [opts.onClose]
 */
export function openModal({ title, content, size = 'md', onClose } = {}) {
  // Close any existing modal first
  if (activeBackdrop) closeModal();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog modal-dialog--${size}">
      <div class="modal-header">
        <h3 class="modal-title">${title || ''}</h3>
        <button class="modal-close-btn" id="modal-close-btn" aria-label="Close modal">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="modal-body" id="modal-body-content"></div>
    </div>
  `;

  const body = backdrop.querySelector('#modal-body-content');
  if (typeof content === 'string') {
    body.innerHTML = content;
  } else if (content instanceof HTMLElement) {
    body.appendChild(content);
  }

  const modalRoot = document.getElementById('modal-root') || document.body;
  modalRoot.appendChild(backdrop);
  activeBackdrop = backdrop;

  // Animate in
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      backdrop.classList.add('is-visible');
    });
  });

  // Close button
  backdrop.querySelector('#modal-close-btn').addEventListener('click', () => {
    closeModal(onClose);
  });

  // Backdrop click
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal(onClose);
  });

  // Escape key
  const escHandler = (e) => {
    if (e.key === 'Escape') {
      closeModal(onClose);
      document.removeEventListener('keydown', escHandler);
    }
  };
  document.addEventListener('keydown', escHandler);
  backdrop._escHandler = escHandler;
}

/**
 * Close the active modal.
 */
export function closeModal(onClose) {
  if (!activeBackdrop) return;

  const bd = activeBackdrop;
  bd.classList.remove('is-visible');

  // Clean up escape listener
  if (bd._escHandler) {
    document.removeEventListener('keydown', bd._escHandler);
  }

  setTimeout(() => {
    bd.remove();
    if (typeof onClose === 'function') onClose();
  }, 300);

  activeBackdrop = null;
}
