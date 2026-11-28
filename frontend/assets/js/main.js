/**
 * Ligação da vitrine da base visual.
 * Nenhuma regra de negócio: apenas demonstra os componentes base.
 */
import { bindModal, closeModal, openModal, showToast } from './ui.js';

const modal = document.getElementById('modal-exemplo');
const toastStack = document.getElementById('toast-stack');

bindModal(modal);

document.querySelectorAll('[data-modal-open]').forEach((button) => {
  button.addEventListener('click', () => openModal(modal));
});

document.querySelectorAll('[data-modal-close]').forEach((button) => {
  button.addEventListener('click', () => closeModal(modal));
});

document.querySelectorAll('[data-toast]').forEach((button) => {
  button.addEventListener('click', () => {
    showToast(toastStack, {
      title: button.dataset.toastTitle || 'Notificação',
      message: button.dataset.toastMessage || '',
      variant: button.dataset.toast || 'info',
    });
  });
});
