// utils/auth.js — Simple localStorage-based auth

export function getUsers() {
  try { return JSON.parse(localStorage.getItem('wc_users') || '{}'); } catch { return {}; }
}

function saveUsers(users) {
  localStorage.setItem('wc_users', JSON.stringify(users));
}

export function getCurrentUser() {
  try { return JSON.parse(sessionStorage.getItem('wc_user') || 'null'); } catch { return null; }
}

function setCurrentUser(user) {
  sessionStorage.setItem('wc_user', JSON.stringify(user));
}

export function register(username, password) {
  const users = getUsers();
  if (!username || !password) return { ok: false, error: 'Fill in all fields!' };
  if (username.length < 3) return { ok: false, error: 'Username min 3 characters' };
  if (password.length < 4) return { ok: false, error: 'Password min 4 characters' };
  if (users[username.toLowerCase()]) return { ok: false, error: 'Username already taken!' };

  const user = { username, avatar: pickAvatar(), joinedAt: new Date().toISOString(), projects: [] };
  users[username.toLowerCase()] = { ...user, password };
  saveUsers(users);
  setCurrentUser(user);
  return { ok: true, user };
}

export function login(username, password) {
  const users = getUsers();
  const record = users[username.toLowerCase()];
  if (!record) return { ok: false, error: 'User not found!' };
  if (record.password !== password) return { ok: false, error: 'Wrong password!' };
  const user = { username: record.username, avatar: record.avatar, joinedAt: record.joinedAt, projects: record.projects || [] };
  setCurrentUser(user);
  return { ok: true, user };
}

export function logout() {
  sessionStorage.removeItem('wc_user');
}

export function saveProject(projectData) {
  const user = getCurrentUser();
  if (!user) return;
  const users = getUsers();
  const record = users[user.username.toLowerCase()];
  if (!record) return;

  const existing = record.projects || [];
  const idx = existing.findIndex(p => p.id === projectData.id);
  if (idx >= 0) {
    existing[idx] = { ...projectData, updatedAt: new Date().toISOString() };
  } else {
    existing.push({ ...projectData, id: Date.now().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  record.projects = existing;
  users[user.username.toLowerCase()] = record;
  saveUsers(users);

  // Update session
  const updatedUser = { ...user, projects: existing };
  setCurrentUser(updatedUser);
  return updatedUser;
}

export function getUserProjects() {
  const user = getCurrentUser();
  if (!user) return [];
  const users = getUsers();
  return users[user.username.toLowerCase()]?.projects || [];
}

const AVATARS = ['🧑‍💻','👩‍💻','🧙‍♂️','🧙‍♀️','🦸','🦹','🤖','👾','🎮','🐱‍👤'];
function pickAvatar() { return AVATARS[Math.floor(Math.random() * AVATARS.length)]; }
