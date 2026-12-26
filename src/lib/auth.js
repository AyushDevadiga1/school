const USERS_KEY = "school_users";
const SESSION_KEY = "school_session";

function readJSON(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function getUsers() {
  return readJSON(USERS_KEY, []);
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession() {
  return readJSON(SESSION_KEY, null);
}

export function signup({ name, email, grade, password }) {
  const users = getUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: "An account with this email already exists." };
  }
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    grade,
    password, // demo only — plaintext, replace with real auth later
    level: 1,
    xp: 0,
    skills: {},
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  localStorage.setItem(SESSION_KEY, JSON.stringify(user.id));
  return { user };
}

export function login(email, password) {
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) return { error: "Invalid email or password." };
  localStorage.setItem(SESSION_KEY, JSON.stringify(user.id));
  return { user };
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function updateUser(id, patch) {
  const users = getUsers();
  const i = users.findIndex((u) => u.id === id);
  if (i < 0) return null;
  users[i] = { ...users[i], ...patch };
  saveUsers(users);
  return users[i];
}

export function getCurrentUser() {
  const session = getSession();
  if (!session) return null;
  return getUsers().find((u) => u.id === session) ?? null;
}
