/* =========================================================
   Second Brain · Glass Villa — Local-First Storage Service
   All user data stays strictly in browser localStorage.
   ========================================================= */

export function safeGetStorage(key) {
  try {
    return window.localStorage ? window.localStorage.getItem(key) : null;
  } catch (_) {
    return null;
  }
}

export function safeSetStorage(key, value) {
  try {
    if (window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch (_) {
    // Ignore storage quota or sandbox restrictions
  }
  return false;
}

export function loadJSON(key, fallback) {
  try {
    const raw = safeGetStorage(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (_) {
    return fallback;
  }
}

export function saveJSON(key, data) {
  return safeSetStorage(key, JSON.stringify(data));
}
