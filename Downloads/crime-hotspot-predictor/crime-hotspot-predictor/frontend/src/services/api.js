// services/api.js — Axios base configuration
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => { if (process.env.NODE_ENV === 'development') console.debug(`[API] ${config.method?.toUpperCase()} ${config.url}`); return config; },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || 'Unexpected error';
    console.error('[API Error]', message);
    return Promise.reject(new Error(message));
  }
);

export default api;
