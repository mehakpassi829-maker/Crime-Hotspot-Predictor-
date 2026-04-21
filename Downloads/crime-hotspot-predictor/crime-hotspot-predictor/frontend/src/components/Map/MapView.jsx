// components/Map/MapView.jsx — Main Leaflet map container
import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import HeatmapLayer from './HeatmapLayer';
import ClusterMarkers from './ClusterMarkers';
import PatrolRoutes from './PatrolRoutes';
import useStore from '../../store';
import '../../styles/map.css';

// Fly to location when it changes
function FlyToLocation({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location?.lat && location?.lng) {
      map.flyTo([location.lat, location.lng], 13, { duration: 1.5 });
    }
  }, [location, map]);
  return null;
}

export default function MapView() {
  const location     = useStore((s) => s.location);
  const activeLayers = useStore((s) => s.activeLayers);
  const heatmapData  = useStore((s) => s.heatmapData);
  const hotspots     = useStore((s) => s.hotspots);
  const patrolRoutes = useStore((s) => s.patrolRoutes);

  const center = location?.lat
    ? [location.lat, location.lng]
    : [40.7489, -73.968];

  return (
    <div className="map-wrapper">
      <MapContainer
        center={center}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        zoomControl={true}
        attributionControl={false}
      >
        {/* Dark CartoDB basemap */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution="© CARTO"
          maxZoom={19}
        />

        <FlyToLocation location={location} />

        {activeLayers.heatmap  && <HeatmapLayer  data={heatmapData} />}
        {activeLayers.clusters && <ClusterMarkers hotspots={hotspots} />}
        {activeLayers.patrol   && <PatrolRoutes   routes={patrolRoutes} />}
      </MapContainer>

      {/* Map legend overlay */}
      <div style={styles.legend}>
        <div style={styles.legendTitle}>Risk Level</div>
        <div style={styles.legendGradient} />
        <div style={styles.legendLabels}>
          <span>Low</span><span>Medium</span><span>High</span>
        </div>
        <div style={{ marginTop: 10 }}>
          <div style={styles.legendRow}>
            <div style={{ ...styles.legendDot, background: 'var(--neon)' }} />
            <span>K-Means Centroid</span>
          </div>
          <div style={styles.legendRow}>
            <div style={{ width: 18, height: 3, background: 'var(--green)', borderRadius: 2 }} />
            <span>Patrol Route</span>
          </div>
        </div>
      </div>

      {/* Info bar */}
      <div style={styles.infoBar}>
        <InfoChip color="var(--red)"   label={`High Risk: ${hotspots.filter(h => h.risk_level === 'high').length} zones`} />
        <InfoChip color="var(--amber)" label={`Medium: ${hotspots.filter(h => h.risk_level === 'medium').length} zones`} />
        <InfoChip color="var(--green)" label={`Low: ${hotspots.filter(h => h.risk_level === 'low').length} zones`} />
      </div>
    </div>
  );
}

function InfoChip({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
      <div style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
      {label}
    </div>
  );
}

const styles = {
  legend: {
    position: 'absolute', bottom: 20, right: 20, zIndex: 500,
    background: 'var(--navy-2)', border: '1px solid var(--panel-border)',
    borderRadius: 10, padding: '12px 14px', minWidth: 150,
  },
  legendTitle: { fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 },
  legendGradient: { height: 8, borderRadius: 4, background: 'linear-gradient(90deg, #22c55e, #f59e0b, #ef4444)', marginBottom: 4 },
  legendLabels: { display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' },
  legendRow: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 4 },
  legendDot: { width: 10, height: 10, borderRadius: '50%', opacity: 0.8 },
  infoBar: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 500,
    background: 'rgba(5,13,26,0.85)', borderBottom: '1px solid var(--panel-border)',
    padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 20,
    backdropFilter: 'blur(8px)',
  },
};
