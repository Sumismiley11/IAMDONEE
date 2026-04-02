// pages/step-learn.js — Step 5: Learn HTML, CSS, JS, and Deploy

import { navigateTo } from '../utils/router.js';
import { getState, setState } from '../utils/state.js';
import { renderProgressBar, makeCodeBlock, showToast } from '../utils/ui.js';

const TABS = [
  { id: 'html', label: 'HTML', icon: '🏗️', color: 'html' },
  { id: 'css', label: 'CSS', icon: '🎨', color: 'css' },
  { id: 'js', label: 'JavaScript', icon: '⚡', color: 'js' },
  { id: 'deploy', label: 'Deploy', icon: '🚀', color: 'deploy' },
];

export function renderLearnStep(container) {
  const state = getState();
  const lessons = state.lessons;

  if (!lessons) {
    navigateTo('analyze');
    return;
  }

  const visited = new Set(state.visitedTabs || []);
  let activeTab = [...visited].find(t => TABS.some(tab => tab.id === t)) || 'html';
  visited.add(activeTab);

  const page = document.createElement('div');
  page.className = 'step-page page';
  renderProgressBar(page, 'learn');

  const content = document.createElement('div');
  content.className = 'step-content';
  content.style.maxWidth = '1100px';

  content.innerHTML = `
    <div class="step-header" style="margin-bottom:24px;">
      <div class="step-tag">Step 5 of 6</div>
      <h1>Your Personalized Lessons 📚</h1>
      <p>Jump between tabs freely — learn HTML first, then CSS, then JS, or explore in any order you like. You can always come back!</p>
    </div>

    <div class="learn-layout">
      <!-- Sidebar -->
      <div class="learn-sidebar">
        <div class="sidebar-tabs" id="sidebar-tabs">
          ${TABS.map(tab => `
            <button class="sidebar-tab${activeTab === tab.id ? ' active' : ''}" data-tab="${tab.id}" id="tab-btn-${tab.id}">
              <span class="tab-icon">${tab.icon}</span>
              ${tab.label}
              ${visited.has(tab.id) ? '<span class="tab-check">✓</span>' : ''}
            </button>
          `).join('')}
        </div>

        <div style="margin-top:16px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-md);padding:16px;">
          <div style="font-size:0.75rem;color:var(--text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:10px;">Your Project</div>
          <div style="font-size:0.85rem;color:var(--text-primary);font-weight:600;margin-bottom:6px;">💡 ${state.idea?.substring(0,40)}${state.idea?.length > 40 ? '...' : ''}</div>
          ${state.palette ? `
            <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px;">🎨 ${state.palette.name}</div>
            <div style="display:flex;height:16px;border-radius:4px;overflow:hidden;">
              ${state.palette.colors.map(c => `<div style="flex:1;background:${c}"></div>`).join('')}
            </div>
          ` : ''}
        </div>

        <button class="btn btn-ghost btn-sm" id="back-to-sketch" style="width:100%;margin-top:12px;justify-content:center;">← Restart</button>
      </div>

      <!-- Main Content -->
      <div class="learn-main" id="learn-main">
        ${TABS.map(tab => `
          <div class="lesson-content${activeTab === tab.id ? ' active' : ''}" id="lesson-${tab.id}">
          </div>
        `).join('')}
      </div>
    </div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  // Render all lesson tabs
  renderHtmlLesson(content, lessons.htmlLesson);
  renderCssLesson(content, lessons.cssLesson);
  renderJsLesson(content, lessons.jsLesson);
  renderDeployLesson(content, lessons.deployLesson);

  // Tab switching
  content.querySelector('#sidebar-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('.sidebar-tab');
    if (!btn) return;
    const tab = btn.dataset.tab;
    switchTab(tab);
  });

  function switchTab(tabId) {
    activeTab = tabId;
    visited.add(tabId);
    setState({ visitedTabs: [...visited] });

    // Update sidebar
    content.querySelectorAll('.sidebar-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === tabId);
    });

    // Mark visited tabs with checkmarks
    visited.forEach(v => {
      const btn = content.querySelector(`#tab-btn-${v}`);
      if (btn && !btn.querySelector('.tab-check')) {
        const check = document.createElement('span');
        check.className = 'tab-check';
        check.textContent = '✓';
        btn.appendChild(check);
      }
    });

    // Show/hide content
    content.querySelectorAll('.lesson-content').forEach(el => el.classList.remove('active'));
    content.querySelector(`#lesson-${tabId}`)?.classList.add('active');

    window.scrollTo({ top: 80, behavior: 'smooth' });
  }

  content.querySelector('#back-to-sketch').addEventListener('click', () => {
    if (confirm('Go back to the beginning? Your lessons will be saved.')) {
      navigateTo('landing');
    }
  });
}

function renderHtmlLesson(container, lesson) {
  if (!lesson) return;
  const el = container.querySelector('#lesson-html');

  const header = document.createElement('div');
  header.className = 'lesson-section';
  header.innerHTML = `
    <span class="lesson-tag html">HTML</span>
    <h2 style="margin-bottom:12px;">${lesson.title}</h2>
    <p>${lesson.intro}</p>
    ${lesson.concepts ? `
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
        ${lesson.concepts.map(c => `
          <span style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.2);color:#ef4444;padding:4px 12px;border-radius:99px;font-size:0.8rem;font-weight:600;">${c}</span>
        `).join('')}
      </div>
    ` : ''}
  `;
  el.appendChild(header);

  if (lesson.code) {
    const codeSection = document.createElement('div');
    codeSection.className = 'lesson-section';
    codeSection.innerHTML = '<h3 style="margin-bottom:12px;">📄 Your HTML Code</h3><p style="margin-bottom:12px;">This is the complete HTML for your website. Read it, understand it, then type it in VS Code!</p>';
    codeSection.appendChild(makeCodeBlock(lesson.code, 'html'));
    if (lesson.codeExplanation) {
      codeSection.innerHTML += `<div class="tip-box"><span class="tip-box-icon">💡</span><p><strong>What this means:</strong> ${lesson.codeExplanation}</p></div>`;
    }
    el.appendChild(codeSection);
  }

  if (lesson.task) {
    const taskSection = document.createElement('div');
    taskSection.className = 'lesson-section';
    taskSection.innerHTML = `
      <h3 style="margin-bottom:12px;">✅ Your Task</h3>
      <div class="task-card">
        <div class="task-card-title">📋 ${lesson.task.title}</div>
        <ol class="task-steps">
          ${(lesson.task.steps || []).map(s => `<li>${s}</li>`).join('')}
        </ol>
      </div>
    `;
    el.appendChild(taskSection);
  }

  if (lesson.tip) {
    const tipEl = document.createElement('div');
    tipEl.className = 'tip-box';
    tipEl.innerHTML = `<span class="tip-box-icon">🔥</span><p><strong>Pro tip:</strong> ${lesson.tip}</p>`;
    el.appendChild(tipEl);
  }

  // Next button
  const nextBtn = document.createElement('div');
  nextBtn.style.cssText = 'text-align:right;margin-top:20px;';
  nextBtn.innerHTML = `<button class="btn btn-primary" id="html-next-btn">Next: Learn CSS 🎨 →</button>`;
  el.appendChild(nextBtn);
  nextBtn.querySelector('#html-next-btn').addEventListener('click', () => {
    container.closest('.step-page')?.querySelector('[data-tab="css"]')?.click();
  });
}

function renderCssLesson(container, lesson) {
  if (!lesson) return;
  const el = container.querySelector('#lesson-css');

  const header = document.createElement('div');
  header.className = 'lesson-section';
  header.innerHTML = `
    <span class="lesson-tag css">CSS</span>
    <h2 style="margin-bottom:12px;">${lesson.title}</h2>
    <p>${lesson.intro}</p>
    ${lesson.concepts ? `
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
        ${lesson.concepts.map(c => `
          <span style="background:rgba(59,130,246,0.1);border:1px solid rgba(59,130,246,0.2);color:#60a5fa;padding:4px 12px;border-radius:99px;font-size:0.8rem;font-weight:600;">${c}</span>
        `).join('')}
      </div>
    ` : ''}
  `;
  el.appendChild(header);

  if (lesson.code) {
    const codeSection = document.createElement('div');
    codeSection.className = 'lesson-section';
    codeSection.innerHTML = '<h3 style="margin-bottom:12px;">🎨 Your CSS Code</h3><p style="margin-bottom:12px;">This styles your entire website using your chosen color palette!</p>';
    codeSection.appendChild(makeCodeBlock(lesson.code, 'css'));
    if (lesson.codeExplanation) {
      codeSection.innerHTML += `<div class="tip-box"><span class="tip-box-icon">💡</span><p><strong>What this means:</strong> ${lesson.codeExplanation}</p></div>`;
    }
    el.appendChild(codeSection);
  }

  if (lesson.task) {
    const taskSection = document.createElement('div');
    taskSection.className = 'lesson-section';
    taskSection.innerHTML = `
      <h3 style="margin-bottom:12px;">✅ Your Task</h3>
      <div class="task-card">
        <div class="task-card-title">📋 ${lesson.task.title}</div>
        <ol class="task-steps">
          ${(lesson.task.steps || []).map(s => `<li>${s}</li>`).join('')}
        </ol>
      </div>
    `;
    el.appendChild(taskSection);
  }

  if (lesson.tip) {
    const tipEl = document.createElement('div');
    tipEl.className = 'tip-box';
    tipEl.innerHTML = `<span class="tip-box-icon">🔥</span><p><strong>Pro tip:</strong> ${lesson.tip}</p>`;
    el.appendChild(tipEl);
  }

  const nextBtn = document.createElement('div');
  nextBtn.style.cssText = 'text-align:right;margin-top:20px;';
  nextBtn.innerHTML = `<button class="btn btn-primary" id="css-next-btn">Next: Learn JavaScript ⚡ →</button>`;
  el.appendChild(nextBtn);
  nextBtn.querySelector('#css-next-btn').addEventListener('click', () => {
    container.closest('.step-page')?.querySelector('[data-tab="js"]')?.click();
  });
}

function renderJsLesson(container, lesson) {
  if (!lesson) return;
  const el = container.querySelector('#lesson-js');

  const header = document.createElement('div');
  header.className = 'lesson-section';
  header.innerHTML = `
    <span class="lesson-tag js">JavaScript</span>
    <h2 style="margin-bottom:12px;">${lesson.title}</h2>
    <p>${lesson.intro}</p>
    ${lesson.concepts ? `
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
        ${lesson.concepts.map(c => `
          <span style="background:rgba(234,179,8,0.1);border:1px solid rgba(234,179,8,0.2);color:#fbbf24;padding:4px 12px;border-radius:99px;font-size:0.8rem;font-weight:600;">${c}</span>
        `).join('')}
      </div>
    ` : ''}
  `;
  el.appendChild(header);

  if (lesson.code) {
    const codeSection = document.createElement('div');
    codeSection.className = 'lesson-section';
    codeSection.innerHTML = '<h3 style="margin-bottom:12px;">⚡ Your JavaScript Code</h3><p style="margin-bottom:12px;">This makes your website interactive and alive!</p>';
    codeSection.appendChild(makeCodeBlock(lesson.code, 'javascript'));
    if (lesson.codeExplanation) {
      codeSection.innerHTML += `<div class="tip-box"><span class="tip-box-icon">💡</span><p><strong>What this means:</strong> ${lesson.codeExplanation}</p></div>`;
    }
    el.appendChild(codeSection);
  }

  if (lesson.task) {
    const taskSection = document.createElement('div');
    taskSection.className = 'lesson-section';
    taskSection.innerHTML = `
      <h3 style="margin-bottom:12px;">✅ Your Task</h3>
      <div class="task-card">
        <div class="task-card-title">📋 ${lesson.task.title}</div>
        <ol class="task-steps">
          ${(lesson.task.steps || []).map(s => `<li>${s}</li>`).join('')}
        </ol>
      </div>
    `;
    el.appendChild(taskSection);
  }

  if (lesson.tip) {
    const tipEl = document.createElement('div');
    tipEl.className = 'tip-box';
    tipEl.innerHTML = `<span class="tip-box-icon">🔥</span><p><strong>Pro tip:</strong> ${lesson.tip}</p>`;
    el.appendChild(tipEl);
  }

  const nextBtn = document.createElement('div');
  nextBtn.style.cssText = 'text-align:right;margin-top:20px;';
  nextBtn.innerHTML = `<button class="btn btn-primary" id="js-next-btn">Next: Deploy Your Site 🚀 →</button>`;
  el.appendChild(nextBtn);
  nextBtn.querySelector('#js-next-btn').addEventListener('click', () => {
    container.closest('.step-page')?.querySelector('[data-tab="deploy"]')?.click();
  });
}

function renderDeployLesson(container, lesson) {
  if (!lesson) return;
  const el = container.querySelector('#lesson-deploy');

  const header = document.createElement('div');
  header.className = 'lesson-section';
  header.innerHTML = `
    <span class="lesson-tag deploy">Deploy</span>
    <h2 style="margin-bottom:12px;">${lesson.title}</h2>
    <p>${lesson.intro}</p>
  `;
  el.appendChild(header);

  if (lesson.steps?.length) {
    const stepsSection = document.createElement('div');
    stepsSection.className = 'lesson-section';
    stepsSection.innerHTML = `<h3 style="margin-bottom:16px;">📋 Step-by-Step Deployment</h3>`;
    lesson.steps.forEach(step => {
      const card = document.createElement('div');
      card.className = 'deploy-step-card';
      card.innerHTML = `
        <div class="deploy-step-num">${step.num}</div>
        <div>
          <div style="font-weight:700;margin-bottom:4px;">${step.title}</div>
          <div style="font-size:0.9rem;color:var(--text-secondary);">${step.detail}</div>
        </div>
      `;
      stepsSection.appendChild(card);
    });
    el.appendChild(stepsSection);
  }

  // Done button!
  const doneSection = document.createElement('div');
  doneSection.className = 'done-button-wrapper';
  doneSection.innerHTML = `
    <div style="font-size:3rem;margin-bottom:12px;">🎉</div>
    <h3 style="margin-bottom:8px;">Followed all the steps?</h3>
    <p>${lesson.congratsMessage || 'Amazing work! You\'ve built and deployed your first real website!'}</p>
    <button class="btn btn-primary btn-lg" id="done-btn" style="margin-top:20px;animation:pulse-glow 2s ease-in-out infinite;">
      🌟 I'm Done! Take Me to the AI Chat →
    </button>
  `;
  el.appendChild(doneSection);

  doneSection.querySelector('#done-btn').addEventListener('click', () => {
    navigateTo('chat');
  });
}
