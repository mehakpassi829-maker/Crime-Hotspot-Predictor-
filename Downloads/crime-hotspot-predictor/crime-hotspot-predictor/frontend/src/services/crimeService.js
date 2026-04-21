// services/crimeService.js — All crime-related API calls
import api from './api';

export const crimeService = {
  /** Get paginated + filtered crimes */
  getAll: (params = {}) => api.get('/api/crimes', { params }).then(r => r.data),

  /** Get dashboard statistics */
  getStats: () => api.get('/api/crimes/stats').then(r => r.data),

  /** Get heatmap data [lat, lng, weight] */
  getHeatmap: (params = {}) => api.get('/api/crimes/heatmap', { params }).then(r => r.data),

  /** Create a new crime record */
  create: (payload) => api.post('/api/crimes', payload).then(r => r.data),

  /** Delete a crime */
  remove: (id) => api.delete(`/api/crimes/${id}`),
};
