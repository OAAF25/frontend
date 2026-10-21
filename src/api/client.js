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

export default api;
