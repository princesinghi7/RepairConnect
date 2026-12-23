import axios from 'axios';

// Local development uses Vite's /api proxy. For deployment, set
// VITE_API_BASE_URL to the backend origin plus /api/v1.
const configuredBase = (import.meta.env.VITE_API_BASE_URL || '/api/v1').trim();
const api = axios.create({
  baseURL: configuredBase.replace(/\/$/, ''),
  withCredentials: true,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (!error.response) {
      const message = error.code === 'ECONNABORTED'
        ? 'The API did not respond in time. Check that MongoDB and the RepairConnect backend are running.'
        : 'Cannot reach the RepairConnect API. Run start-repairconnect.bat and wait until the backend says it is listening on port 5000.';
      return Promise.reject(new Error(message));
    }
    const body = error.response.data;
    const serverMessage = typeof body === 'string'
      ? body.replace(/<[^>]*>/g, ' ').trim().slice(0, 240)
      : body?.message || body?.error;
    const statusMessage = error.response.status === 404
      ? 'The login API route was not found. Restart the backend and check the API URL.'
      : error.response.status === 503
        ? 'The API or database is unavailable. Check backend/.env and the MongoDB connection.'
        : error.response.status >= 500
          ? `Server error (HTTP ${error.response.status}). Check the RepairConnect API terminal for the matching error.`
          : `Request failed (HTTP ${error.response.status}).`;
    return Promise.reject(new Error(serverMessage || statusMessage));
  },
);

export default api;
