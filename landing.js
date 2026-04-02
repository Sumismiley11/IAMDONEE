// pages/landing.js — Pixel art landing page

import { navigateTo } from '../utils/router.js';
import { openApiModal } from '../utils/ui.js';
import { getCurrentUser, logout } from '../utils/auth.js';

function buildPixelCity() {
  const city = document.createElement('div');
  city.className = 'pixel-city';

  // Building configs [width, height, color]
  const buildings = [
    [40,90,'#1a1a3e'],[60,110,'#16162e'],[35,70,'#201040'],
    [50,130,'#1a1a3e'],[45,85,'#16162e'],[70,100,'#1e103a'],
    [30,60,'#201040'],[55,95,'#1a1a3e'],[65,120,'#16162e'],
    [40,80,'#1e103a'],[50,110,'#201040'],[35,75,'#1a1a3e'],
  ];

  function makeLayer() {
    const layer = document.createElement('div');
    layer.style.cssText = 'display:flex;align-items:flex-end;width:max-content;';
    // Duplicate for seamless scroll
    [...buildings, ...buildings].forEach(([w,h,bg]) => {
      const b = document.createElement('div');
      b.style.cssText = `width:${w}px;height:${h}px;background:${bg};border:2px solid #6b21d6;border-bottom:none;flex-shrink:0;position:relative;overflow:hidden;`;
      // Windows
      const rows = Math.floor(h/16);
      const cols = Math.floor(w/12);
      for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() > 0.4) {
            const win = document.createElement('div');
            win.style.cssText = `position:absolute;width:6px;height:6px;background:${Math.random()>0.3?'rgba(0,229,255,0.6)':'rgba(255,230,0,0.5)'};left:${c*12+3}px;top:${r*16}px;`;
            b.appendChild(win);
          }
        }
      }
      layer.appendChild(b);
    });
    return layer;
  }

  const l1 = makeLayer(); l1.className = 'city-layer';
  const l2 = makeLayer(); l2.className = 'city-layer city-layer-2'; l2.style.opacity = '0.4';

  city.appendChild(l2);
  city.appendChild(l1);

  // Ground
  const ground = document.createElement('div');
  ground.style.cssText = 'position:absolute;bottom:0;left:0;right:0;height:8px;background:#6b21d6;';
  city.appendChild(ground);

  return city;
}

export function renderLanding(container) {
  const user = getCurrentUser();

  const page = document.createElement('div');
  page.className = 'landing-page page';

  // Nav
  const nav = document.createElement('nav');
  nav.className = 'landing-nav';
  nav.innerHTML = `
    <div class="landing-logo">⚡ WEBCRAFT</div>
    <div style="display:flex;gap:10px;align-items:center;">
      ${user ? `
        <span style="font-family:var(--font-pixel);font-size:0.55rem;color:var(--px-cyan);">${user.avatar} ${user.username}</span>
        <button class="btn btn-ghost btn-sm" id="saved-btn">💾 My Projects</button>
        <button class="btn btn-ghost btn-sm" id="logout-btn">Exit</button>
      ` : `
        <button class="btn btn-ghost btn-sm" id="login-btn">Login</button>
        <button class="btn btn-pink btn-sm" id="register-btn">▶ Sign Up</button>
      `}
      <button class="btn btn-ghost btn-sm" id="api-key-btn">🔑 API</button>
    </div>
  `;
  page.appendChild(nav);

  // Hero
  const hero = document.createElement('section');
  hero.className = 'landing-hero';
  hero.innerHTML = `
    <div class="hero-badge">★ No experience needed — seriously ★</div>
    <h1 class="hero-title">
      <span class="line-cyan">BUILD YOUR</span><br/>
      <span class="line-pink">FIRST WEBSITE</span>
    </h1>
    <p class="hero-desc">
      Pick an idea → Choose colors → Sketch your layout →
      AI teaches you the code → Go live on the internet. 🌐
    </p>
    <div class="hero-cta">
      <button class="btn btn-cyan btn-lg" id="start-btn">▶ START BUILDING</button>
      ${user ? `<button class="btn btn-ghost btn-lg" id="resume-btn">💾 My Projects</button>` : `<button class="btn btn-ghost btn-lg" id="signup-cta">Create Free Account</button>`}
    </div>

    <div class="pixel-chars" style="margin:28px 0 8px;">
      <span class="px-char">🧑‍💻</span>
      <span class="px-char">🤖</span>
      <span class="px-char">👩‍💻</span>
    </div>
  `;
  page.appendChild(hero);

  // Pixel city
  page.appendChild(buildPixelCity());

  // Steps preview
  const stepsSection = document.createElement('section');
  stepsSection.style.cssText = 'padding:48px 24px 60px;text-align:center;';
  stepsSection.innerHTML = `
    <div style="font-family:var(--font-pixel);font-size:0.65rem;color:var(--px-yellow);text-shadow:2px 2px 0 #886600;margin-bottom:32px;line-height:1.8;">
      ★ HOW IT WORKS ★
    </div>
    <div class="hero-steps-preview">
      ${[
        ['💡','Step 1','Pick Your Idea'],
        ['🎨','Step 2','Choose Colors'],
        ['✏️','Step 3','Sketch Layout'],
        ['🤖','Step 4','AI Analyzes'],
        ['📚','Step 5','Learn & Code'],
        ['🌐','Step 6','Go Live!'],
      ].map(([icon,num,title]) => `
        <div class="preview-step">
          <span class="preview-step-icon">${icon}</span>
          <div class="preview-step-num">${num}</div>
          <div class="preview-step-title">${title}</div>
        </div>
      `).join('')}
    </div>
  `;
  page.appendChild(stepsSection);

  // Features
  const features = document.createElement('section');
  features.style.cssText = 'max-width:900px;margin:0 auto;padding:20px 24px 80px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px;';
  features.innerHTML = `
    ${[
      ['🧠','AI-Powered Code','Gemini reads your sketch and generates the actual code for YOUR specific site — not generic examples.'],
      ['🎮','Game-Style Learning','Tab between HTML → CSS → JS → Deploy freely. Revisit any lesson any time. No lock-out.'],
      ['💬','AI Chat After','Want to add features later? Just ask the AI chat — it knows your project and gives you exact code.'],
      ['💾','Save Your Progress','Log in to save every project you build. Come back any time to continue where you left off.'],
    ].map(([icon,title,desc]) => `
      <div class="px-box" style="padding:20px;">
        <div style="font-size:1.8rem;margin-bottom:10px;">${icon}</div>
        <div style="font-family:var(--font-pixel);font-size:0.55rem;color:var(--px-cyan);margin-bottom:8px;line-height:1.8;">${title}</div>
        <div style="font-family:var(--font-retro);font-size:1rem;color:var(--text-muted);line-height:1.6;">${desc}</div>
      </div>
    `).join('')}
  `;
  page.appendChild(features);

  container.appendChild(page);

  // Events
  nav.querySelector('#api-key-btn').addEventListener('click', openApiModal);
  page.querySelector('#start-btn').addEventListener('click', () => navigateTo('idea'));
  page.querySelector('#signup-cta, #signup-cta')?.addEventListener?.('click', () => navigateTo('register'));
  page.querySelector('#login-btn')?.addEventListener('click', () => navigateTo('login'));
  page.querySelector('#register-btn')?.addEventListener('click', () => navigateTo('register'));
  page.querySelector('#saved-btn')?.addEventListener('click', () => navigateTo('saved'));
  page.querySelector('#resume-btn')?.addEventListener('click', () => navigateTo('saved'));
  page.querySelector('#logout-btn')?.addEventListener('click', () => { logout(); navigateTo('landing'); });

  // Signup CTA (non-logged-in start btn fallback)
  const signupCta = page.querySelector('#signup-cta');
  if (signupCta) signupCta.addEventListener('click', () => navigateTo('register'));
}
