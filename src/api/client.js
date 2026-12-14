import axios from 'axios';

/**
 * Single HTTP client for the whole app. Every request goes to the API Gateway, which
 * validates the JWT and routes /api/auth, /api/jobs, /api/applications and
 * /api/notifications to the right microservice.
 *
 * VITE_API_BASE_URL is empty by default: the browser calls /api/... on its own origin and
 * the Vite dev server (or nginx in Docker) forwards it to the gateway.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

let unauthorizedHandler = null;

/** Called when the gateway rejects our token (expired or invalid), so the app can sign out. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    // A 401 from login itself means wrong password, not an expired session.
    if (status === 401 && !url.startsWith('/api/auth/') && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);

/** Turns any API failure into a sentence that tells the user what happened. */
export function getErrorMessage(error, fallback = 'Something went wrong. Try again.') {
  if (!error) return fallback;
  if (error.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Try again.';
  }
  if (!error.response) {
    return "Can't reach the server. Check that the backend is running.";
  }
  const { status, data } = error.response;
  if (data && typeof data.error === 'string' && data.error.trim()) {
    return data.error;
  }
  if (status === 401) return 'Your session has ended. Sign in again.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find that.";
  if (status === 503) return 'This part of the site is temporarily unavailable. Try again in a moment.';
  return fallback;
}
