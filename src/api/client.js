import axios from 'axios';

/**
 * Shared axios instance — every page/context imports this instead of
 * calling axios directly, so the base URL and session-cookie behaviour
 * stay in one place.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  withCredentials: true, // send the PHP session cookie on every request
});

// CSRF: the backend rejects every POST/PUT/DELETE without this session's
// token (see Middleware\Csrf on the backend) — fetched once and cached in
// memory, then attached to every mutating request automatically so no
// call site has to think about it.
let csrfToken = null;
let csrfFetch = null;

function getCsrfToken() {
  if (csrfToken) return Promise.resolve(csrfToken);
  if (!csrfFetch) {
    csrfFetch = api.get('/auth/csrf-token').then((r) => {
      csrfToken = r.data.csrf_token;
      csrfFetch = null;
      return csrfToken;
    });
  }
  return csrfFetch;
}

const MUTATING = new Set(['post', 'put', 'delete', 'patch']);

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING.has(method) && config.url !== '/auth/csrf-token') {
    config.headers['X-CSRF-Token'] = await getCsrfToken();
  }
  return config;
});

export default api;
