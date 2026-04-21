// components/Map/PatrolRoutes.jsx — Patrol route polylines and waypoint markers
import React from 'react';
import { Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const riskColor = (r) => r === 'high' ? '#ef4444' : r === 'medium' ? '#f59e0b' : '#22c55e';

function waypointIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:12px;height:12px;border-radius:50%;background:${color};border:2px solid rgba(255,255,255,0.5);"></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  });
}

export default function PatrolRoutes({ routes = [] }) {
  return routes.map((route) => {
    const color   = riskColor(route.risk_level);
    const stops   = route.stops ?? [];
    const coords  = stops.map((s) => [s.lat, s.lng]);
    if (coords.length < 2) return null;

    return (
      <React.Fragment key={route.id}>
        <Polyline
          positions={coords}
          pathOptions={{ color, weight: 3, opacity: 0.85, dashArray: '8 5' }}
        >
          <Popup>
            <div style={{ fontFamily: 'Outfit, sans-serif', minWidth: 160 }}>
              <div style={{ fontSize: 11, fontFamily: 'monospace', color, letterSpacing: '0.08em', marginBottom: 4 }}>PATROL ROUTE</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{route.name}</div>
              <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace' }}>
                {route.distance_km} km · {route.est_minutes} min · {route.num_stops} stops
              </div>
            </div>
          </Popup>
        </Polyline>
        {stops.map((stop, si) => (
          <Marker key={si} position={[stop.lat, stop.lng]} icon={waypointIcon(color)}>
            <Popup>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 12 }}>
                <strong>{stop.name}</strong><br />
                <span style={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: 11 }}>Stop {si + 1} of {stops.length}</span>
              </div>
            </Popup>
          </Marker>
        ))}
      </React.Fragment>
    );
  });
}
