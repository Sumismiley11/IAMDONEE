// utils/ui.js — Shared UI helpers

import { getCurrentUser } from './auth.js';
import { navigateTo } from './router.js';

export function showToast(message, type = 'default') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

export function openApiModal() {
  document.getElementById('api-modal').classList.remove('hidden');
}

export function closeApiModal() {
  document.getElementById('api-modal').classList.add('hidden');
}

export function renderProgressBar(container, activeStep) {
  const STEPS = [
    { id: 'idea', label: 'Idea', num: 1 },
    { id: 'theme', label: 'Theme', num: 2 },
    { id: 'sketch', label: 'Sketch', num: 3 },
    { id: 'analyze', label: 'AI', num: 4 },
    { id: 'learn', label: 'Learn', num: 5 },
    { id: 'chat', label: 'Chat', num: 6 },
  ];

  const stepOrder = STEPS.map(s => s.id);
  const activeIdx = stepOrder.indexOf(activeStep);
  const user = getCurrentUser();

  const nav = document.createElement('nav');
  nav.className = 'progress-nav';
  nav.innerHTML = `
    <div class="progress-inner">
      <div class="progress-logo" style="cursor:pointer;" id="nav-logo">⚡WC</div>
      <div class="progress-steps">
        ${STEPS.map((step, i) => {
          const isDone = i < activeIdx;
          const isActive = i === activeIdx;
          const cls = isDone ? 'done' : isActive ? 'active' : '';
          return `
            ${i > 0 ? `<div class="step-line ${isDone ? 'done' : ''}"></div>` : ''}
            <div class="step-dot ${cls}" title="${step.label}">${isDone ? '✓' : step.num}</div>
          `;
        }).join('')}
      </div>
      <div class="progress-nav-right">
        ${user ? `
          <span style="font-family:var(--font-pixel);font-size:0.45rem;color:var(--px-cyan);">${user.avatar}</span>
          <button class="btn btn-ghost btn-sm" id="nav-save">💾 Save</button>
          <button class="btn btn-ghost btn-sm" id="nav-saved">My Projects</button>
        ` : `
          <button class="btn btn-ghost btn-sm" id="nav-login">Login</button>
        `}
        <button class="btn btn-ghost btn-sm" id="nav-api">🔑</button>
      </div>
    </div>
  `;

  container.appendChild(nav);

  nav.querySelector('#nav-logo').addEventListener('click', () => navigateTo('landing'));
  nav.querySelector('#nav-api').addEventListener('click', openApiModal);
  nav.querySelector('#nav-login')?.addEventListener('click', () => navigateTo('login'));
  nav.querySelector('#nav-saved')?.addEventListener('click', () => navigateTo('saved'));

  nav.querySelector('#nav-save')?.addEventListener('click', () => {
    // Trigger save from state
    import('./auth.js').then(({ saveProject }) => {
      import('./state.js').then(({ getState }) => {
        const s = getState();
        const project = {
          id: s.currentProjectId || null,
          idea: s.idea,
          palette: s.palette,
          lessons: s.lessons,
          analysis: s.analysis,
          visitedTabs: [...(s.visitedTabs || [])],
          chatHistory: s.chatHistory || [],
        };
        const updated = saveProject(project);
        if (updated) {
          const saved = updated.projects?.find(p => p.idea === project.idea);
          if (saved) {
            import('./state.js').then(({ setState }) => setState({ currentProjectId: saved.id }));
          }
          showToast('✓ Project saved!', 'success');
        }
      });
    });
  });

  return nav;
}

export function makeCodeBlock(code, lang = 'html') {
  const div = document.createElement('div');
  div.className = 'code-block';
  div.innerHTML = `
    <div class="code-block-header">
      <span class="code-block-lang">${lang}</span>
      <button class="copy-btn" data-code="${encodeURIComponent(code)}">📋 Copy</button>
    </div>
    <pre><code>${escapeHtml(code)}</code></pre>
  `;
  div.querySelector('.copy-btn').addEventListener('click', e => {
    const btn = e.currentTarget;
    const text = decodeURIComponent(btn.dataset.code);
    copyToClipboard(text, btn);
  });
  return div;
}

function copyToClipboard(text, btn) {
  const done = () => {
    btn.textContent = '✅ Copied!';
    btn.classList.add('copied');
    setTimeout(() => { btn.textContent = '📋 Copy'; btn.classList.remove('copied'); }, 2000);
  };
  // Try modern clipboard API first
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { alert('Copy failed — please select and copy manually.'); }
  document.body.removeChild(ta);
}

export function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export function renderMarkdownish(text) {
  text = text.replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<div class="code-block"><div class="code-block-header"><span class="code-block-lang">${lang||'code'}</span><button class="copy-btn" onclick="navigator.clipboard.writeText(decodeURIComponent('${encodeURIComponent(code.trim())}')).then(()=>{this.textContent='✅';setTimeout(()=>this.textContent='📋 Copy',2000)})">📋 Copy</button></div><pre><code>${escapeHtml(code.trim())}</code></pre></div>`;
  });
  text = text.replace(/`([^`]+)`/g, '<code style="background:rgba(107,33,214,0.2);padding:2px 6px;font-family:var(--font-mono);font-size:0.85em">$1</code>');
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--px-white)">$1</strong>');
  const paras = text.split('\n\n').filter(Boolean);
  return paras.map(p => {
    if (p.includes('<div class="code-block">')) return p;
    return `<p>${p.replace(/\n/g,'<br/>')}</p>`;
  }).join('');
}
