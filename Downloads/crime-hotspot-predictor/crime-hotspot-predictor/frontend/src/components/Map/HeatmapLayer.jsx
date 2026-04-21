// components/Map/HeatmapLayer.jsx — Leaflet.heat heatmap layer
import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';

export default function HeatmapLayer({ data = [] }) {
  const map      = useMap();
  const layerRef = useRef(null);

  useEffect(() => {
    if (layerRef.current) {
      map.removeLayer(layerRef.current);
      layerRef.current = null;
    }
    if (!data.length) return;

    const points = data.map((d) => [d.lat, d.lng, d.weight ?? 0.5]);

    layerRef.current = L.heatLayer(points, {
      radius: 28,
      blur:   18,
      maxZoom: 17,
      max: 1.0,
      gradient: { 0.1: '#22c55e', 0.3: '#84cc16', 0.5: '#f59e0b', 0.7: '#f97316', 1.0: '#ef4444' },
    });

    layerRef.current.addTo(map);

    return () => {
      if (layerRef.current) map.removeLayer(layerRef.current);
    };
  }, [data, map]);

  return null;
}
