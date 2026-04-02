// main.js — App entry point

import { navigateTo } from './utils/router.js';
import { getState, getApiKey, setApiKey } from './utils/state.js';
import { showToast, openApiModal, closeApiModal } from './utils/ui.js';

function init() {
  const state = getState();
  const startPage = state.currentPage || 'landing';
  navigateTo(['analyze'].includes(startPage) ? 'landing' : startPage);
  setupApiModal();
}

function setupApiModal() {
  const modal = document.getElementById('api-modal');
  const input = document.getElementById('api-key-input');
  const status = document.getElementById('api-key-status');
  const saveBtn = document.getElementById('save-api-key');
  const closeBtn = document.getElementById('close-api-modal');
  const toggleBtn = document.getElementById('toggle-key-visibility');

  // Show modal status based on stored key (but DON'T pre-fill the input to avoid confusion)
  function refreshModalStatus() {
    const currentKey = getApiKey();
    if (currentKey) {
      // Show last 6 chars so user knows a key exists but can't accidentally re-save old one
      const masked = '••••••••••••••••••' + currentKey.slice(-6);
      status.textContent = `✓ Current key: ${masked}`;
      status.className = 'key-status success';
    } else {
      status.textContent = '⚠ No API key set — enter yours below';
      status.className = 'key-status error';
    }
    input.value = ''; // Always clear so users must type fresh
    input.type = 'password';
    toggleBtn.textContent = '👁';
  }

  // Refresh every time the modal opens
  const observer = new MutationObserver(() => {
    if (!modal.classList.contains('hidden')) {
      refreshModalStatus();
    }
  });
  observer.observe(modal, { attributes: true, attributeFilter: ['class'] });

  saveBtn.addEventListener('click', () => {
    const key = input.value.trim();
    if (!key) {
      status.textContent = '✖ Please type your new API key';
      status.className = 'key-status error';
      return;
    }
    if (key.length < 20) {
      status.textContent = '✖ Key looks too short — double check it';
      status.className = 'key-status error';
      return;
    }
    setApiKey(key);
    const masked = '••••••••••••••••••' + key.slice(-6);
    status.textContent = `✅ Saved! Key: ${masked}`;
    status.className = 'key-status success';
    showToast('✅ New API key saved!', 'success');
    input.value = '';
    setTimeout(closeApiModal, 1200);
  });

  closeBtn.addEventListener('click', closeApiModal);
  toggleBtn.addEventListener('click', () => {
    input.type = input.type === 'password' ? 'text' : 'password';
    toggleBtn.textContent = input.type === 'password' ? '👁' : '🙈';
  });
  modal.addEventListener('click', e => { if (e.target === modal) closeApiModal(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeApiModal();
    if (e.key === 'Enter' && !modal.classList.contains('hidden')) saveBtn.click();
  });
}

init();
