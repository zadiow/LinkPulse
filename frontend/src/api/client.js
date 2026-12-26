import axios from 'axios';
import { clearSession, getSession } from '../store/sessionStore';
import { mockAdapter } from './mockAdapter';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Shared Axios client for all LinkPulse workspace API calls.
 * - Attaches bearer token from sessionStore.
 * - Clears session on 401 Unauthorized responses.
 * - Uses mockAdapter when VITE_USE_MOCK=true.
 */
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(USE_MOCK ? { adapter: mockAdapter } : {}),
});

apiClient.interceptors.request.use((config) => {
  const { token } = getSession();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearSession();
    }
    return Promise.reject(error);
  }
);
