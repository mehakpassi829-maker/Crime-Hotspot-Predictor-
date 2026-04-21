/**
 * pages/LandingPage.jsx
 * First screen the user sees. Enter a location to launch the dashboard.
 * Geocodes the input via the backend and stores the result in Zustand.
 */

import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useStore from '../store';
import { predictionService } from '../services/predictionService';
import { DEFAULT_CENTER } from '../utils/formatters';

const QUICK_LOCATIONS = [
  { label: 'New York City, NY',  lat: 40.7128, lng: -74.0060 },
  { label: 'Los Angeles, CA',    lat: 34.0522, lng: -118.2437 },
  { label: 'Chicago, IL',        lat: 41.8781, lng: -87.6298 },
  { label: 'Houston, TX',        lat: 29.7604, lng: -95.3698 },
];

export default function LandingPage() {
  const [query,    setQuery]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [focused,  setFocused]  = useState(false);

  const navigate    = useNavigate();
  const bootstrap   = useStore((s) => s.bootstrap);
  const inputRef    = useRef(null);

  const handleSearch = async (locationLabel = query, lat = null, lng = null) => {
    if (!locationLabel.trim()) {
      toast.error('Please enter a location');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Analysing location...');

    try {
      let finalLat = lat;
      let finalLng = lng;

      // If no coords given, try to geocode via backend/Nominatim
      if (!finalLat) {
        try {
          // Small delay to avoid Nominatim rate limit
          await new Promise((r) => setTimeout(r, 300));
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(locationLabel)}&format=json&limit=1`,
            { headers: { 'User-Agent': 'CrimeHotspotPredictor/1.0' } }
          );
          const data = await res.json();
          if (data.length > 0) {
            finalLat = parseFloat(data[0].lat);
            finalLng = parseFloat(data[0].lon);
          }
        } catch {
          // Geocoding failed — fall back to default center
        }
      }

      const location = {
        label: locationLabel,
        lat:   finalLat || DEFAULT_CENTER.lat,
        lng:   finalLng || DEFAULT_CENTER.lng,
      };

      // Load all data in the store
      await bootstrap(location);

      toast.success(`Loaded data for ${locationLabel}`, { id: toastId });
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to load data', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <div style={styles.page}>
      {/* Animated background grid */}
      <div style={styles.grid} aria-hidden="true" />

      {/* Glow orbs */}
      <div style={{ ...styles.orb, ...styles.orb1 }} aria-hidden="true" />
      <div style={{ ...styles.orb, ...styles.orb2 }} aria-hidden="true" />

      <div style={styles.container}>

        {/* Badge */}
        <div style={styles.badge}>
          <span style={styles.badgeDot} />
          ML · GIS · Patrol Intelligence
        </div>

        {/* Title */}
        <h1 style={styles.title}>
          Crime<span style={styles.titleAccent}>Hotspot</span>
          <br />Predictor
        </h1>

        {/* Subtitle */}
        <p style={styles.subtitle}>
          Analyze and predict crime-prone areas using intelligent<br />
          data insights, machine learning, and real-time GIS mapping.
        </p>

        {/* Feature pills */}
        <div style={styles.pills}>
          {['K-Means Clustering', 'Random Forest', 'Patrol Optimization', 'Live Heatmaps'].map((f) => (
            <span key={f} style={styles.pill}>{f}</span>
          ))}
        </div>

        {/* Search bar */}
        <div style={{ ...styles.searchWrap, ...(focused ? styles.searchWrapFocused : {}) }}>
          {/* Location icon */}
          <svg style={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
            <circle cx="12" cy="9" r="2.5"/>
          </svg>

          <input
            ref={inputRef}
            style={styles.input}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Enter your city or neighbourhood..."
            disabled={loading}
            autoComplete="off"
          />

          <button
            style={{ ...styles.searchBtn, ...(loading ? styles.searchBtnLoading : {}) }}
            onClick={() => handleSearch()}
            disabled={loading}
          >
            {loading ? (
              <span style={styles.spinner} />
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 18, height: 18 }}>
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            )}
          </button>
        </div>

        {/* Quick location chips */}
        <div style={styles.quickRow}>
          <span style={styles.quickLabel}>Quick select:</span>
          {QUICK_LOCATIONS.map((loc) => (
            <button
              key={loc.label}
              style={styles.quickChip}
              onClick={() => {
                setQuery(loc.label);
                handleSearch(loc.label, loc.lat, loc.lng);
              }}
              disabled={loading}
            >
              {loc.label}
            </button>
          ))}
        </div>

        {/* Stats row */}
        <div style={styles.statsRow}>
          {[
            { value: '1,000+', label: 'Crime Records' },
            { value: '94%',    label: 'ML Accuracy'   },
            { value: '18',     label: 'Hotspot Zones' },
            { value: '4',      label: 'Patrol Routes'  },
          ].map(({ value, label }) => (
            <div key={label} style={styles.statItem}>
              <span style={styles.statValue}>{value}</span>
              <span style={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>

      </div>

      {/* Bottom wordmark */}
      <div style={styles.footer}>
        Powered by FastAPI · React · Scikit-learn · Leaflet.js
      </div>
    </div>
  );
}

// ── Inline styles ──────────────────────────────────────────────────────────
const styles = {
  page: {
    minHeight:       '100vh',
    background:      'var(--navy)',
    display:         'flex',
    flexDirection:   'column',
    alignItems:      'center',
    justifyContent:  'center',
    position:        'relative',
    overflow:        'hidden',
    padding:         '40px 20px',
  },
  grid: {
    position:         'absolute',
    inset:            0,
    backgroundImage:  `
      linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
    `,
    backgroundSize:   '40px 40px',
    pointerEvents:    'none',
  },
  orb: {
    position:         'absolute',
    borderRadius:     '50%',
    filter:           'blur(80px)',
    pointerEvents:    'none',
  },
  orb1: {
    width:    500, height:  500,
    top:      -120, left:   -100,
    background: 'rgba(59,130,246,0.08)',
  },
  orb2: {
    width:    400, height:  400,
    bottom:   -80, right:   -80,
    background: 'rgba(124,58,237,0.08)',
  },
  container: {
    position:       'relative',
    zIndex:         1,
    display:        'flex',
    flexDirection:  'column',
    alignItems:     'center',
    maxWidth:        640,
    width:           '100%',
    animation:       'fadeIn 0.7s ease both',
  },
  badge: {
    display:      'flex',
    alignItems:   'center',
    gap:          7,
    background:   'rgba(59,130,246,0.1)',
    border:       '1px solid rgba(59,130,246,0.25)',
    borderRadius: 99,
    padding:      '5px 14px',
    fontSize:     11,
    fontFamily:   "'DM Mono', monospace",
    letterSpacing: '0.1em',
    color:         'var(--neon-bright)',
    textTransform: 'uppercase',
    marginBottom:  24,
  },
  badgeDot: {
    width:        6, height:  6,
    borderRadius: '50%',
    background:   '#22c55e',
    animation:    'pulse 2s infinite',
    display:      'inline-block',
  },
  title: {
    fontFamily:   "'Syne', sans-serif",
    fontSize:     'clamp(42px, 8vw, 72px)',
    fontWeight:   800,
    lineHeight:   1.05,
    textAlign:    'center',
    color:        'var(--text-1)',
    letterSpacing: '-0.03em',
    marginBottom:  20,
  },
  titleAccent: {
    background:          'linear-gradient(135deg, var(--neon), var(--purple-light))',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor:  'transparent',
  },
  subtitle: {
    fontSize:     16,
    color:        'var(--text-2)',
    textAlign:    'center',
    lineHeight:   1.65,
    marginBottom: 24,
    fontWeight:   300,
  },
  pills: {
    display:       'flex',
    flexWrap:      'wrap',
    gap:            8,
    justifyContent:'center',
    marginBottom:   36,
  },
  pill: {
    background:   'rgba(15,31,56,0.8)',
    border:       '1px solid rgba(80,150,255,0.15)',
    borderRadius:  99,
    padding:       '4px 12px',
    fontSize:      11,
    color:         'var(--text-2)',
    fontFamily:    "'DM Mono', monospace",
    letterSpacing: '0.06em',
  },
  searchWrap: {
    display:      'flex',
    alignItems:   'center',
    width:        '100%',
    background:   'rgba(10,22,40,0.9)',
    border:       '1px solid rgba(80,150,255,0.18)',
    borderRadius:  14,
    padding:       '6px 6px 6px 16px',
    gap:           10,
    transition:    'border-color 0.2s, box-shadow 0.2s',
    marginBottom:  16,
    backdropFilter:'blur(12px)',
  },
  searchWrapFocused: {
    borderColor: 'rgba(96,165,250,0.45)',
    boxShadow:   '0 0 0 3px rgba(59,130,246,0.12)',
  },
  searchIcon: {
    width: 18, height: 18,
    color: 'var(--neon)',
    flexShrink: 0,
  },
  input: {
    flex:        1,
    background:  'transparent',
    border:      'none',
    outline:     'none',
    color:       'var(--text-1)',
    fontSize:    15,
    fontFamily:  "'Outfit', sans-serif",
    lineHeight:  1,
  },
  searchBtn: {
    width:        44,  height:     44,
    borderRadius: 10,
    border:       'none',
    background:   'linear-gradient(135deg, var(--neon), var(--purple))',
    color:        'white',
    cursor:       'pointer',
    display:      'flex',
    alignItems:   'center',
    justifyContent:'center',
    flexShrink:   0,
    transition:   'opacity 0.2s, transform 0.15s',
  },
  searchBtnLoading: {
    opacity: 0.7,
  },
  spinner: {
    display:       'inline-block',
    width:         16, height:    16,
    border:        '2px solid rgba(255,255,255,0.3)',
    borderTopColor:'white',
    borderRadius:  '50%',
    animation:     'spin 0.7s linear infinite',
  },
  quickRow: {
    display:        'flex',
    flexWrap:       'wrap',
    alignItems:     'center',
    gap:             8,
    justifyContent: 'center',
    marginBottom:    48,
  },
  quickLabel: {
    fontSize:   12,
    color:      'var(--text-3)',
    fontFamily: "'DM Mono', monospace",
  },
  quickChip: {
    background:   'transparent',
    border:       '1px solid rgba(80,150,255,0.15)',
    borderRadius:  99,
    padding:       '4px 12px',
    fontSize:      12,
    color:         'var(--text-2)',
    cursor:        'pointer',
    fontFamily:    "'Outfit', sans-serif",
    transition:    'all 0.15s',
  },
  statsRow: {
    display:        'flex',
    gap:             40,
    flexWrap:       'wrap',
    justifyContent: 'center',
  },
  statItem: {
    display:       'flex',
    flexDirection: 'column',
    alignItems:    'center',
    gap:            4,
  },
  statValue: {
    fontFamily:   "'Syne', sans-serif",
    fontSize:      28,
    fontWeight:    700,
    color:         'var(--text-1)',
  },
  statLabel: {
    fontSize:   12,
    color:      'var(--text-3)',
    fontFamily: "'DM Mono', monospace",
    letterSpacing:'0.06em',
  },
  footer: {
    position:   'absolute',
    bottom:      20,
    fontSize:    11,
    color:       'var(--text-3)',
    fontFamily:  "'DM Mono', monospace",
    letterSpacing:'0.08em',
  },
};
