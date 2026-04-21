// components/Map/ClusterMarkers.jsx — K-Means cluster markers
import React from 'react';
import { Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

const riskColor = (r) => r === 'high' ? '#ef4444' : r === 'medium' ? '#f59e0b' : '#22c55e';

function clusterIcon(index, risk) {
  const color = riskColor(risk);
  const size  = risk === 'high' ? 44 : risk === 'medium' ? 36 : 28;
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid rgba(255,255,255,0.4);display:flex;align-items:center;justify-content:center;font-family:monospace;font-size:10px;color:white;font-weight:600;box-shadow:0 0 14px ${color}88;">${index + 1}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function ClusterMarkers({ hotspots = [] }) {
  return hotspots.map((h, i) => {
    const color = riskColor(h.risk_level);
    return (
      <React.Fragment key={h.id ?? i}>
        <Circle
          center={[h.center_lat, h.center_lng]}
          radius={h.radius_m ?? 400}
          pathOptions={{ color, fillColor: color, fillOpacity: 0.08, weight: 1, dashArray: '4 4' }}
        />
        <Marker position={[h.center_lat, h.center_lng]} icon={clusterIcon(i, h.risk_level)}>
          <Popup>
            <div style={{ fontFamily: 'Outfit, sans-serif', minWidth: 180 }}>
              <div style={{ fontSize: 11, fontFamily: 'monospace', color, letterSpacing: '0.08em', marginBottom: 4 }}>
                CLUSTER #{i + 1} · {h.risk_level?.toUpperCase()}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
                {h.area_name || `Zone ${h.cluster_id}`}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Tag color={color}>{h.crime_count} incidents</Tag>
                {h.dominant_crime && <Tag color="#60a5fa">{h.dominant_crime}</Tag>}
                {h.borough && <Tag color="#a78bfa">{h.borough}</Tag>}
              </div>
            </div>
          </Popup>
        </Marker>
      </React.Fragment>
    );
  });
}

function Tag({ color, children }) {
  return (
    <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 4, fontFamily: 'monospace', background: `${color}18`, color, border: `1px solid ${color}30` }}>
      {children}
    </span>
  );
}
