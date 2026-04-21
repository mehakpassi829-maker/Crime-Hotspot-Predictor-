// store/index.js — Zustand global state
import { create } from 'zustand';
import { crimeService } from '../services/crimeService';
import { predictionService } from '../services/predictionService';

const useStore = create((set, get) => ({
  // Location from landing page
  location: null,
  setLocation: (loc) => set({ location: loc }),

  // Map layers
  activeLayers: { heatmap: true, clusters: false, patrol: false },
  toggleLayer: (name) => set((s) => ({ activeLayers: { ...s.activeLayers, [name]: !s.activeLayers[name] } })),

  // Filters
  filters: { crime_type: '', time_period: '', borough: '', is_weekend: null },
  setFilter: (key, value) => set((s) => ({ filters: { ...s.filters, [key]: value } })),
  resetFilters: () => set({ filters: { crime_type: '', time_period: '', borough: '', is_weekend: null } }),

  // Stats
  stats: null,
  loadStats: async () => {
    try { set({ stats: await crimeService.getStats() }); } catch (e) { console.error(e); }
  },

  // Heatmap
  heatmapData: [], heatmapLoading: false,
  loadHeatmap: async (filters = {}) => {
    set({ heatmapLoading: true });
    try { const res = await crimeService.getHeatmap(filters); set({ heatmapData: res.data || [] }); }
    catch (e) { console.error(e); } finally { set({ heatmapLoading: false }); }
  },

  // Hotspots
  hotspots: [], hotspotsLoading: false,
  loadHotspots: async () => {
    set({ hotspotsLoading: true });
    try { const res = await predictionService.getHotspots(); set({ hotspots: res.data || [] }); }
    catch (e) { console.error(e); } finally { set({ hotspotsLoading: false }); }
  },
  detectHotspots: async (payload) => {
    set({ hotspotsLoading: true });
    try { const res = await predictionService.detectHotspots(payload); set({ hotspots: res.hotspots || [] }); }
    finally { set({ hotspotsLoading: false }); }
  },

  // Patrol
  patrolRoutes: [], patrolLoading: false,
  loadPatrol: async () => {
    set({ patrolLoading: true });
    try { const res = await predictionService.getPatrol(); set({ patrolRoutes: res.data || [] }); }
    catch (e) { console.error(e); } finally { set({ patrolLoading: false }); }
  },
  generatePatrol: async (payload) => {
    set({ patrolLoading: true });
    try { const res = await predictionService.generatePatrol(payload); set({ patrolRoutes: res.routes || [] }); }
    finally { set({ patrolLoading: false }); }
  },

  // UI
  sidebarOpen: true, rightPanelOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
}));

export default useStore;
