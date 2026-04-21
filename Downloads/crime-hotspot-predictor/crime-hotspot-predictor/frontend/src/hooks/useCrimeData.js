// hooks/useCrimeData.js — Custom hook that loads crime data on mount
import { useEffect } from 'react';
import useStore from '../store';

export function useCrimeData() {
  const loadStats    = useStore((s) => s.loadStats);
  const loadHeatmap  = useStore((s) => s.loadHeatmap);
  const loadHotspots = useStore((s) => s.loadHotspots);
  const loadPatrol   = useStore((s) => s.loadPatrol);
  const stats        = useStore((s) => s.stats);
  const heatmapData  = useStore((s) => s.heatmapData);
  const hotspots     = useStore((s) => s.hotspots);

  useEffect(() => {
    loadStats();
    loadHeatmap();
    loadHotspots();
  }, []);

  return { stats, heatmapData, hotspots };
}
