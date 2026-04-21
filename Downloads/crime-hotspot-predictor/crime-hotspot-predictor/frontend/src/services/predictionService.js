// services/predictionService.js — ML prediction API calls
import api from './api';

export const predictionService = {
  /** Predict risk at a single location */
  predict: (payload) => api.post('/api/predict', payload).then(r => r.data),

  /** Detect hotspots (K-Means) */
  detectHotspots: (payload = {}) => api.post('/api/hotspots/detect', payload).then(r => r.data),

  /** List stored hotspots */
  getHotspots: (params = {}) => api.get('/api/hotspots', { params }).then(r => r.data),

  /** Generate patrol routes */
  generatePatrol: (payload = {}) => api.post('/api/patrol/generate', payload).then(r => r.data),

  /** List stored patrol routes */
  getPatrol: () => api.get('/api/patrol').then(r => r.data),

  /** Retrain the RF model */
  retrain: () => api.post('/api/predict/train').then(r => r.data),
};
