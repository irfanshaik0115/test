// ── AgriChain API Client ──
const API = 'http://localhost:4000/api';

// ── Session helpers ──
function getToken() {
  return localStorage.getItem('agrichain_token');
}
function getUser() {
  try { return JSON.parse(localStorage.getItem('agrichain_user')); } catch { return null; }
}
function setSession(token, user) {
  localStorage.setItem('agrichain_token', token);
  localStorage.setItem('agrichain_user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('agrichain_token');
  localStorage.removeItem('agrichain_user');
}
function logout() {
  clearSession();
  window.location.href = 'auth.html';
}

// ── Core fetch wrapper ──
async function apiFetch(path, opts = {}) {
  const token = getToken();
  const res = await fetch(API + path, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': 'Bearer ' + token } : {}),
    },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ── AUTH ──
async function register({ firstName, lastName, email, password, role, walletAddress }) {
  const data = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ firstName, lastName, email, password, role, walletAddress }),
  });
  setSession(data.token, data.user);
  return data;
}

async function login(email, password) {
  const data = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setSession(data.token, data.user);
  return data;
}

// ── PRODUCTS ──
async function getProducts(filters) {
  const qs = filters ? '?' + new URLSearchParams(filters).toString() : '';
  return apiFetch('/products' + qs);
}

async function getProduct(id) {
  return apiFetch('/products/' + id);
}

async function getProductHistory(id) {
  return apiFetch('/products/' + id + '/history');
}

async function addProduct(payload) {
  return apiFetch('/products', { method: 'POST', body: JSON.stringify(payload) });
}

async function transferProduct(id, payload) {
  return apiFetch('/products/' + id + '/transfer', { method: 'PUT', body: JSON.stringify(payload) });
}

// ── STATS ──
async function getStats() {
  return apiFetch('/stats');
}

// ── Expose globally ──
window.AgriAPI = {
  // auth
  register, login, logout,
  getToken, getUser, setSession, clearSession,
  // products
  getProducts, getProduct, getProductHistory, addProduct, transferProduct,
  // stats
  getStats,
};
