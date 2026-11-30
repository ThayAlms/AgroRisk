const crypto = require('node:crypto');

const WINDOW_MS = 15 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const attempts = globalThis.__agroRiskLoginAttempts || new Map();
globalThis.__agroRiskLoginAttempts = attempts;

function clientAddress(request) {
  const forwarded = String(request.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || request.headers?.['x-real-ip'] || request.socket?.remoteAddress || 'unknown';
}

function loginKey(request, email) {
  const normalizedEmail = String(email || '').trim().toLowerCase().slice(0, 254);
  return crypto.createHash('sha256').update(`${clientAddress(request)}\n${normalizedEmail}`).digest('hex');
}

function prune(now) {
  if (attempts.size < 1000) return;
  for (const [key, entry] of attempts) {
    const newestFailure = entry.failures.at(-1) || 0;
    if (entry.blockedUntil <= now && newestFailure <= now - WINDOW_MS) attempts.delete(key);
  }
}

function state(request, email, now = Date.now()) {
  prune(now);
  const key = loginKey(request, email);
  const entry = attempts.get(key);
  if (!entry) return { allowed: true, retryAfter: 0 };
  if (entry.blockedUntil > now) {
    return { allowed: false, retryAfter: Math.ceil((entry.blockedUntil - now) / 1000) };
  }
  entry.failures = entry.failures.filter((timestamp) => timestamp > now - WINDOW_MS);
  if (!entry.failures.length) attempts.delete(key);
  return { allowed: true, retryAfter: 0 };
}

function recordFailure(request, email, now = Date.now()) {
  const key = loginKey(request, email);
  const entry = attempts.get(key) || { failures: [], blockedUntil: 0 };
  entry.failures = entry.failures.filter((timestamp) => timestamp > now - WINDOW_MS);
  entry.failures.push(now);
  if (entry.failures.length >= MAX_FAILURES) entry.blockedUntil = now + BLOCK_MS;
  attempts.set(key, entry);
  return state(request, email, now);
}

function clear(request, email) {
  attempts.delete(loginKey(request, email));
}

module.exports = { WINDOW_MS, BLOCK_MS, MAX_FAILURES, state, recordFailure, clear };
