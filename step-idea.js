// pages/step-idea.js — Step 1: Pick your idea

import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';
import { renderProgressBar, showToast } from '../utils/ui.js';
import { IDEAS } from '../data/ideas.js';

export function renderIdeaStep(container) {
  const state = getState();

  const page = document.createElement('div');
  page.className = 'step-page page';

  // Progress bar
  renderProgressBar(page, 'idea');

  const content = document.createElement('div');
  content.className = 'step-content';

  content.innerHTML = `
    <div class="step-header">
      <div class="step-tag">Step 1 of 6</div>
      <h1>What do you want to build? 💡</h1>
      <p>Type your idea, or pick one of the suggestions below. Don't overthink it — any idea is a great idea!</p>
    </div>

    <div class="idea-input-wrapper">
      <textarea
        id="idea-textarea"
        class="standalone-input"
        placeholder="e.g. A cool portfolio website to show my art projects..."
        rows="3"
        style="resize:none;border-radius:var(--radius-lg);padding:18px 20px;font-size:1.05rem;"
      >${state.idea || ''}</textarea>
      <div style="text-align:right;margin-top:6px;font-size:0.78rem;color:var(--text-muted);">
        <span id="char-count">0</span> characters
      </div>
    </div>

    <h3 style="margin-bottom:16px;color:var(--text-secondary);font-size:0.9rem;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">Or pick a suggestion ↓</h3>

    <div class="ideas-grid" id="ideas-grid"></div>

    <div class="step-footer">
      <button class="btn btn-ghost" id="back-btn">← Back</button>
      <button class="btn btn-primary" id="next-btn">Next: Choose Theme →</button>
    </div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  // Render idea cards
  const grid = content.querySelector('#ideas-grid');
  const textarea = content.querySelector('#idea-textarea');
  const charCount = content.querySelector('#char-count');

  IDEAS.forEach(idea => {
    const card = document.createElement('div');
    card.className = `idea-card${state.idea === idea.prompt ? ' selected' : ''}`;
    card.dataset.id = idea.id;
    card.innerHTML = `
      <div class="idea-card-emoji">${idea.emoji}</div>
      <div class="idea-card-title">${idea.title}</div>
      <div class="idea-card-desc">${idea.desc}</div>
    `;

    card.addEventListener('click', () => {
      grid.querySelectorAll('.idea-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      if (idea.id === 'custom') {
        textarea.focus();
        textarea.value = '';
      } else {
        textarea.value = idea.prompt;
        updateCount();
      }
    });

    grid.appendChild(card);
  });

  function updateCount() {
    charCount.textContent = textarea.value.length;
  }
  updateCount();
  textarea.addEventListener('input', updateCount);

  content.querySelector('#back-btn').addEventListener('click', () => navigateTo('landing'));

  content.querySelector('#next-btn').addEventListener('click', () => {
    const idea = textarea.value.trim();
    if (!idea) {
      showToast('Please describe your idea first! 💡', 'error');
      textarea.focus();
      return;
    }
    setState({ idea });
    navigateTo('theme');
  });
}
