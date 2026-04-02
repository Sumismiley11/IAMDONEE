// pages/step-analyze.js — Step 4 (Redirect to Builder instead of AI)

import { navigateTo } from '../utils/router.js';
import { getState } from '../utils/state.js';
import { renderProgressBar } from '../utils/ui.js';

const LOADING_MESSAGES = [
  '🤖 Looking at your sketch...',
  '🧠 Understanding your idea...',
  '🎨 Preparing your builder...',
  '⚙️ Setting things up...',
  '✨ Almost ready...',
];

export function renderAnalyzeStep(container) {
  const state = getState();

  const page = document.createElement('div');
  page.className = 'step-page page';

  renderProgressBar(page, 'analyze');

  const content = document.createElement('div');
  content.className = 'step-content';
  content.style.maxWidth = '800px';

  content.innerHTML = `
    <div class="analyze-loading" style="text-align:center;padding:60px 20px;">
      <div style="font-size:3rem;margin-bottom:20px;">🤖</div>
      <h2 id="loading-msg" class="gradient-text">
        Preparing your builder...
      </h2>
      <p style="max-width:400px;margin:0 auto;">
        Instead of AI guessing your sketch, you'll build it yourself using a drag-and-drop builder (like Figma 👀).
      </p>

      <div class="loading-dots" style="margin-top:20px;">
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
        <div class="loading-dot"></div>
      </div>
    </div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  // Animate loading text
  let msgIdx = 0;
  const loadingMsg = content.querySelector('#loading-msg');

  const interval = setInterval(() => {
    msgIdx = (msgIdx + 1) % LOADING_MESSAGES.length;
    loadingMsg.style.opacity = '0';

    setTimeout(() => {
      loadingMsg.textContent = LOADING_MESSAGES[msgIdx];
      loadingMsg.style.opacity = '1';
    }, 300);
  }, 2000);

  loadingMsg.style.transition = 'opacity 0.3s ease';

  // Show sketch preview if available
  if (state.sketchDataUrl) {
    const img = document.createElement('img');
    img.src = state.sketchDataUrl;
    img.style = `
      max-width:100%;
      margin-top:20px;
      border-radius:12px;
      border:1px solid var(--border);
    `;
    content.appendChild(img);
  }

  // 🚀 Redirect to builder after short delay
  setTimeout(() => {
    clearInterval(interval);
    navigateTo('builder');
  }, 2500);
}