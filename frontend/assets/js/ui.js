/**
 * Utilitários de interface — JavaScript ES6+ puro, sem frameworks.
 * Responsabilidade: abrir/fechar modais e emitir toasts não-bloqueantes.
 */

const ESCAPE_KEY = 'Escape';

export function openModal(modal, { initialFocus } = {}) {
  if (!modal) return;

  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-modal-open');

  const target = initialFocus
    || modal.querySelector('[data-modal-close], button, input, select, textarea');
  target?.focus();
}

export function closeModal(modal) {
  if (!modal || modal.getAttribute('aria-hidden') === 'true') return;

  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-modal-open');
}

export function bindModal(modal) {
  if (!modal) return;

  modal.addEventListener('click', (event) => {
    const clickedBackdrop = event.target === modal;
    const clickedCloser = event.target instanceof Element
      && event.target.closest('[data-modal-close]') !== null;

    if (clickedBackdrop || clickedCloser) closeModal(modal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === ESCAPE_KEY) closeModal(modal);
  });
}

export function showToast(stack, {
  title = 'Notificação',
  message = '',
  variant = 'info',
  duration = 4500,
} = {}) {
  if (!stack) return null;

  const toast = document.createElement('div');
  toast.className = `toast toast--${variant}`;
  toast.setAttribute('role', variant === 'danger' ? 'alert' : 'status');

  const body = document.createElement('div');
  body.className = 'toast__body';

  const heading = document.createElement('p');
  heading.className = 'toast__title';
  heading.textContent = title;
  body.append(heading);

  if (message) {
    const text = document.createElement('p');
    text.className = 'toast__message';
    text.textContent = message;
    body.append(text);
  }

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'toast__close';
  close.setAttribute('aria-label', 'Fechar notificação');
  close.textContent = '\u00D7';
  close.addEventListener('click', () => toast.remove());

  toast.append(body, close);
  stack.append(toast);

  if (duration > 0) {
    window.setTimeout(() => toast.remove(), duration);
  }

  return toast;
}
