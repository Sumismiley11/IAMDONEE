// pages/saved.js — Saved projects page

import { navigateTo } from '../utils/router.js';
import { getUserProjects, getCurrentUser } from '../utils/auth.js';
import { setState } from '../utils/state.js';
import { renderProgressBar } from '../utils/ui.js';

export function renderSavedPage(container) {
  const user = getCurrentUser();
  const projects = getUserProjects();

  const page = document.createElement('div');
  page.className = 'step-page page';

  // Use a minimal nav for this page
  const nav = document.createElement('nav');
  nav.className = 'progress-nav';
  nav.innerHTML = `
    <div class="progress-inner">
      <div class="progress-logo">💾 WebCraft</div>
      <div style="flex:1"></div>
      <div class="progress-nav-right">
        <button class="btn btn-ghost btn-sm" id="back-home">← Back</button>
      </div>
    </div>
  `;
  page.appendChild(nav);
  nav.querySelector('#back-home').addEventListener('click', () => navigateTo('landing'));

  const content = document.createElement('div');
  content.className = 'saved-page';

  content.innerHTML = `
    <h1>[ SAVED PROJECTS ]</h1>
    <p style="font-family:var(--font-retro);font-size:1.1rem;color:var(--text-muted);">
      ${user ? `${user.avatar} ${user.username}'s` : 'Your'} website projects — pick up where you left off!
    </p>
    <div class="projects-grid" id="projects-grid"></div>
  `;

  page.appendChild(content);
  container.appendChild(page);

  const grid = content.querySelector('#projects-grid');

  if (!projects.length) {
    grid.innerHTML = `
      <div class="empty-projects" style="grid-column:1/-1;">
        <div style="font-size:3rem;margin-bottom:16px;">📭</div>
        <p>NO SAVED PROJECTS YET<br/><br/>Complete lessons and click "Save Progress"<br/>to keep your work here!</p>
        <button class="btn btn-cyan" style="margin-top:20px;" id="start-new">▶ Start Building</button>
      </div>
    `;
    grid.querySelector('#start-new')?.addEventListener('click', () => navigateTo('idea'));
    return;
  }

  projects.slice().reverse().forEach(project => {
    const card = document.createElement('div');
    card.className = 'project-card';

    const tabs = ['html','css','js','deploy'];
    const visited = new Set(project.visitedTabs || []);
    const paletteColors = project.palette?.colors || ['#1a1a2e','#6b21d6','#9b59f7','#ff6eb4','#e8e8ff'];

    card.innerHTML = `
      <div class="project-card-palette">
        ${paletteColors.map(c => `<div style="flex:1;background:${c}"></div>`).join('')}
      </div>
      <div class="project-card-body">
        <div class="project-card-title">${project.idea?.substring(0,40)}${project.idea?.length > 40 ? '...' : ''}</div>
        <div class="project-card-meta">
          🎨 ${project.palette?.name || 'Custom'} &nbsp;·&nbsp;
          ${new Date(project.updatedAt).toLocaleDateString()}
        </div>
        <div class="project-card-progress">
          ${tabs.map(t => `
            <span class="progress-pill ${visited.has(t) ? 'done' : 'pending'}">
              ${t.toUpperCase()} ${visited.has(t) ? '✓' : '○'}
            </span>
          `).join('')}
        </div>
        <div class="project-card-actions">
          <button class="btn btn-cyan btn-sm" data-id="${project.id}" data-action="resume">▶ Resume</button>
          <button class="btn btn-ghost btn-sm" data-id="${project.id}" data-action="delete">🗑</button>
        </div>
      </div>
    `;

    card.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'resume') {
          // Restore project state and navigate to learn
          setState({
            idea: project.idea,
            palette: project.palette,
            lessons: project.lessons,
            analysis: project.analysis,
            visitedTabs: new Set(project.visitedTabs || []),
            chatHistory: project.chatHistory || [],
          });
          navigateTo('learn');
        } else if (action === 'delete') {
          if (confirm('Delete this project?')) {
            deleteProject(project.id);
            navigateTo('saved');
          }
        }
      });
    });

    grid.appendChild(card);
  });
}

function deleteProject(id) {
  const { getCurrentUser, getUsers } = { getCurrentUser: () => { try { return JSON.parse(sessionStorage.getItem('wc_user')); } catch { return null; } }, getUsers: () => { try { return JSON.parse(localStorage.getItem('wc_users') || '{}'); } catch { return {}; } } };
  const user = getCurrentUser();
  if (!user) return;
  const key = user.username.toLowerCase();
  const users = JSON.parse(localStorage.getItem('wc_users') || '{}');
  if (!users[key]) return;
  users[key].projects = (users[key].projects || []).filter(p => p.id !== id);
  localStorage.setItem('wc_users', JSON.stringify(users));
  const updated = { ...user, projects: users[key].projects };
  sessionStorage.setItem('wc_user', JSON.stringify(updated));
}
