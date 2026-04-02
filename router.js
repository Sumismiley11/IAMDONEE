// utils/router.js — SPA router

import { getState, setState } from './state.js';
import { renderLanding } from '../pages/landing.js';
import { renderIdeaStep } from '../pages/step-idea.js';
import { renderThemeStep } from '../pages/step-theme.js';
import { renderSketchStep } from '../pages/step-sketch.js';
import { renderAnalyzeStep } from '../pages/step-analyze.js';
import { renderLearnStep } from '../pages/step-learn.js';
import { renderChatStep } from '../pages/step-chat.js';
import { renderLoginPage, renderRegisterPage } from '../pages/auth.js';
import { renderSavedPage } from '../pages/saved.js';
import { renderBuilderStep } from '../pages/step-builder.js';

routes.builder = renderBuilderStep;
const ROUTES = {
  landing: renderLanding,
  idea: renderIdeaStep,
  theme: renderThemeStep,
  sketch: renderSketchStep,
  analyze: renderAnalyzeStep,
  learn: renderLearnStep,
  chat: renderChatStep,
  login: renderLoginPage,
  register: renderRegisterPage,
  saved: renderSavedPage,
};

export function navigateTo(page) {
  setState({ currentPage: page });
  const container = document.getElementById('page-container');
  container.innerHTML = '';
  const renderer = ROUTES[page];
  if (renderer) renderer(container);
  window.scrollTo({ top: 0, behavior: 'instant' });
}
