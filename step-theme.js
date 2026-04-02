// pages/step-theme.js — Step 2: Choose a color palette

import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';
import { renderProgressBar, showToast } from '../utils/ui.js';
import { PALETTES } from '../data/palettes.js';

export function renderThemeStep(container) {
  const state = getState();

  const page = document.createElement('div');
  page.className = 'step-page page';
  renderProgressBar(page, 'theme');

  const content = document.createElement('div');
  content.className = 'step-content';

  let selectedPalette = state.palette || null;
  let usingCustom = false;

  content.innerHTML = `
    <div class="step-header">
      <div class="step-tag">Step 2 of 6</div>
      <h1>Pick your vibe 🎨</h1>
      <p>Choose a color palette for your website. This sets the whole mood. You can also create a custom one!</p>
    </div>

    <div class="palettes-grid" id="palettes-grid"></div>

    <div class="custom-palette-section" id="custom-section">
      <h3>🖌️ Build Your Own Palette</h3>
      <p style="margin-bottom:16px;">Pick 5 colors to create your own unique theme:</p>
      <div class="color-pickers" id="color-pickers">
        <div class="color-picker-item">
          <input type="color" id="cp-1" value="#0a0a1a" />
          <label>Background</label>
        </div>
        <div class="color-picker-item">
          <input type="color" id="cp-2" value="#1a1a2e" />
          <label>Surface</label>
        </div>
        <div class="color-picker-item">
          <input type="color" id="cp-3" value="#8b5cf6" />
          <label>Primary</label>
        </div>
        <div class="color-picker-item">
          <input type="color" id="cp-4" value="#a78bfa" />
          <label>Accent</label>
        </div>
        <div class="color-picker-item">
          <input type="color" id="cp-5" value="#f1f0ff" />
          <label>Text</label>
        </div>
      </div>
      <div id="custom-preview" style="margin-top:16px;border-radius:var(--radius-sm);overflow:hidden;height:40px;display:flex;"></div>
      <button class="btn btn-secondary btn-sm" id="use-custom-btn" style="margin-top:14px;">✓ Use This Palette</button>
    </div>

    <!-- Selected indicator -->
    <div id="selected-indicator" style="display:none;background:rgba(139,92,246,0.1);border:1px solid rgba(139,92,246,0.3);border-radius:var(--radius-md);padding:14px 20px;margin-top:20px;display:flex;align-items:center;gap:12px;">
      <span style="font-size:1.2rem;">✅</span>
      <span id="selected-label" style="font-weight:600;color:var(--primary-light);">Palette selected</span>
    </div>

    <div class="step-footer">
      <button class="btn btn-ghost" id="back-btn">← Back</button>
      <button class="btn btn-primary" id="next-btn">Next: Sketch Layout →</button>
    </div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  // Render palette cards
  const grid = content.querySelector('#palettes-grid');

  PALETTES.forEach(palette => {
    const card = document.createElement('div');
    card.className = `palette-card${selectedPalette?.id === palette.id ? ' selected' : ''}`;
    card.dataset.id = palette.id;

    const swatches = palette.colors.map(c =>
      `<div class="palette-swatch" style="background:${c}"></div>`
    ).join('');

    card.innerHTML = `
      <div class="palette-swatches">${swatches}</div>
      <div class="palette-info">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div class="palette-name">${palette.name}</div>
          <span class="palette-check">✓</span>
        </div>
        <div class="palette-desc">${palette.desc}</div>
      </div>
    `;

    card.addEventListener('click', () => {
      grid.querySelectorAll('.palette-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedPalette = palette;
      usingCustom = false;
      updateIndicator(`"${palette.name}" selected`);
    });

    grid.appendChild(card);
  });

  // Custom palette preview
  function updateCustomPreview() {
    const colors = ['cp-1','cp-2','cp-3','cp-4','cp-5'].map(id => 
      content.querySelector(`#${id}`).value
    );
    const preview = content.querySelector('#custom-preview');
    preview.innerHTML = colors.map(c => `<div style="flex:1;background:${c}"></div>`).join('');
  }
  updateCustomPreview();

  ['cp-1','cp-2','cp-3','cp-4','cp-5'].forEach(id => {
    content.querySelector(`#${id}`).addEventListener('input', updateCustomPreview);
  });

  content.querySelector('#use-custom-btn').addEventListener('click', () => {
    const colors = ['cp-1','cp-2','cp-3','cp-4','cp-5'].map(id => 
      content.querySelector(`#${id}`).value
    );
    selectedPalette = {
      id: 'custom',
      name: 'Custom Palette',
      desc: 'Your unique palette',
      colors,
    };
    usingCustom = true;
    grid.querySelectorAll('.palette-card').forEach(c => c.classList.remove('selected'));
    updateIndicator('Custom palette selected ✨');
    showToast('Custom palette set! 🎨');
  });

  function updateIndicator(label) {
    const indicator = content.querySelector('#selected-indicator');
    indicator.style.display = 'flex';
    content.querySelector('#selected-label').textContent = label;
  }

  if (selectedPalette) {
    updateIndicator(`"${selectedPalette.name}" selected`);
  }

  content.querySelector('#back-btn').addEventListener('click', () => navigateTo('idea'));

  content.querySelector('#next-btn').addEventListener('click', () => {
    if (!selectedPalette) {
      showToast('Please pick a color palette first! 🎨', 'error');
      return;
    }
    setState({ palette: selectedPalette });
    navigateTo('sketch');
  });
}
