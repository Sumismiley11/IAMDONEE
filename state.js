// utils/state.js — Global app state management

const DEFAULT_STATE = {
  currentPage: 'landing',
  idea: '',
  palette: null,      // palette object
  customColors: [],   // array of hex strings for custom palette
  sketchDataUrl: null, // base64 image from canvas or upload
  sketchSource: null,  // 'canvas' | 'upload'
  analysis: null,      // AI analysis result object
  lessons: null,       // Generated lesson plan from AI
  visitedTabs: new Set(), // Which learn tabs have been visited
  chatHistory: [],     // Array of {role, text}
};

let _state = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem('webcraft_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      parsed.visitedTabs = new Set(parsed.visitedTabs || []);
      return { ...DEFAULT_STATE, ...parsed };
    }
  } catch (e) {}
  return { ...DEFAULT_STATE };
}

function saveState() {
  try {
    const toSave = {
      ..._state,
      visitedTabs: [..._state.visitedTabs],
    };
    localStorage.setItem('webcraft_state', JSON.stringify(toSave));
  } catch (e) {}
}

export function getState() {
  return _state;
}

export function setState(updates) {
  _state = { ..._state, ...updates };
  saveState();
}

export function resetState() {
  _state = { ...DEFAULT_STATE, visitedTabs: new Set() };
  localStorage.removeItem('webcraft_state');
}

export function getApiKey() {
  return localStorage.getItem('webcraft_api_key') || '';
}

export function setApiKey(key) {
  localStorage.setItem('webcraft_api_key', key);
}
