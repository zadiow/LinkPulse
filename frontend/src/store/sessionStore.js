import { useSyncExternalStore } from 'react';

const SESSION_KEY = 'linkpulse_session_user';
const TOKEN_KEY = 'linkpulse_session_token';

/**
 * Default mock user used only when VITE_USE_MOCK=true and no session exists,
 * so the workspace can be previewed immediately in dev.
 */
const DEV_MOCK_USER = {
  id: 'usr_demo',
  firstName: 'Alex',
  lastName: 'Morgan',
  email: 'alex@linkpulse.dev',
};

function safeReadJson(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function safeReadToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

let state = {
  user: safeReadJson(SESSION_KEY),
  token: safeReadToken(),
};

// Keep store listeners notified across tabs and within the app
const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

/**
 * Read current session snapshot (safe for non-React callers like Axios interceptors).
 * Returns a stable object reference for useSyncExternalStore.
 */
export function getSession() {
  return state;
}

// Keep state synced if another browser tab updates localStorage
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === SESSION_KEY || event.key === TOKEN_KEY || event.key === null) {
      state = {
        user: safeReadJson(SESSION_KEY),
        token: safeReadToken(),
      };
      emit();
    }
  });
}

/**
 * Persist user and bearer token to localStorage and notify subscribers.
 */
export function setSession({ user, token }) {
  try {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }

    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else if (user && !token) {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }

  state = { user: user ?? null, token: token ?? null };
  emit();
}

/**
 * Clear session user and token (used on Log out and on 401 responses).
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }

  state = { user: null, token: null };
  emit();
}

/**
 * Ensure a demo session exists when explicitly requested in mock mode.
 */
export function ensureMockSession() {
  const current = getSession();
  if (!current.user) {
    setSession({ user: DEV_MOCK_USER, token: 'mock_token_linkpulse_demo' });
  }
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * React hook subscribed to the session store.
 */
export function useSession() {
  const snapshot = useSyncExternalStore(subscribe, getSession, getSession);
  return {
    user: snapshot.user,
    token: snapshot.token,
    isAuthenticated: Boolean(snapshot.user),
    setSession,
    clearSession,
  };
}
