// hooks/useMapLayers.js — Layer visibility helper
import useStore from '../store';

export function useMapLayers() {
  const activeLayers = useStore((s) => s.activeLayers);
  const toggleLayer  = useStore((s) => s.toggleLayer);
  return { activeLayers, toggleLayer };
}
