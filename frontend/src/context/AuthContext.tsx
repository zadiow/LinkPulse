import React, { createContext, useContext, useState } from 'react';
import { setSession as setStoreSession, clearSession as clearStoreSession } from '../store/sessionStore';

export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

interface StoredAccount extends AuthUser {
  password: string;
}

interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthResult>;
  signup: (payload: SignupPayload) => Promise<AuthResult>;
  logout: () => void;
}

const SESSION_KEY = 'linkpulse_session_user';
const ACCOUNTS_KEY = 'linkpulse_mock_accounts';

/**
 * NOTE: Client-side mock authentication adapter.
 * Replace `login` and `signup` internals with real API calls when connecting a backend.
 */
function readStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function readSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => readSessionUser());

  const persistSession = (nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
      setStoreSession({ user: nextUser, token: `mock_token_${nextUser.id}` });
    } else {
      localStorage.removeItem(SESSION_KEY);
      clearStoreSession();
    }
  };

  const signup = async (payload: SignupPayload): Promise<AuthResult> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const accounts = readStoredAccounts();

    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const newAccount: StoredAccount = {
      id: `usr_${Date.now()}`,
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: normalizedEmail,
      password: payload.password,
    };

    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));

    const sessionUser: AuthUser = {
      id: newAccount.id,
      firstName: newAccount.firstName,
      lastName: newAccount.lastName,
      email: newAccount.email,
    };
    persistSession(sessionUser);
    return { ok: true };
  };

  const login = async (payload: LoginPayload): Promise<AuthResult> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const accounts = readStoredAccounts();

    const matched = accounts.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === payload.password
    );

    if (!matched) {
      return { ok: false, error: 'Invalid email or password.' };
    }

    persistSession({
      id: matched.id,
      firstName: matched.firstName,
      lastName: matched.lastName,
      email: matched.email,
    });
    return { ok: true };
  };

  const logout = () => {
    persistSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
