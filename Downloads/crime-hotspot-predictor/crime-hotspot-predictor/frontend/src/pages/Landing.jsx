// pages/Landing.jsx — Landing page with location search bar
// Shown before the dashboard; redirects to /dashboard after location entry.

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store';
import { predictionService } from '../services/predictionService';
import toast from 'react-hot-toast';

// Fallback coords when geocoding fails (defaults to NYC)
const FALLBACK_COORDS = { lat: 40.7489, lng: -73.968 };

export default function Landing() {
  const navigate     = useNavigate();
  const setLocation  = useStore((s) => s.setLocation);
  const [query, setQuery]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      // Try geocoding via backend (Nominatim)
      let lat = FALLBACK_COORDS.lat;
      let lng = FALLBACK_COORDS.lng;

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
          { headers: { 'User-Agent': 'CrimeHotspotPredictor/1.0' } }
        );
        const data = await res.json();
        if (data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      } catch (_) { /* fallback to default */ }

      setLocation({ name: query, lat, lng });
      navigate('/dashboard');
    } catch (err) {
      toast.error('Could not find location. Loading default area.');
      setLocation({ name: query, ...FALLBACK_COORDS });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Background grid pattern */}
      <div style={styles.grid} />

      {/* Glow orbs */}
      <div style={{ ...styles.orb, top: '20%', left: '15%', background: 'rgba(59,130,246,0.12)' }} />
      <div style={{ ...styles.orb, bottom: '25%', right: '12%', background: 'rgba(124,58,237,0.1)', width: 500, height: 500 }} />

      <div style={styles.center}>
        {/* Badge */}
        <div style={styles.badge}>
          <span style={styles.badgeDot} />
          ML · GIS · Real-Time Intelligence
        </div>

        {/* Title */}
        <h1 style={styles.title}>
          Crime<span style={styles.titleAccent}>Hotspot</span>
          <br />Predictor
        </h1>

        {/* Description */}
        <p style={styles.desc}>
          Analyze and predict crime-prone areas using intelligent data insights.
          <br />
          Visualize hotspots, optimize patrol routes, and enhance public safety.
        </p>

        {/* Search bar */}
        <form onSubmit={handleSearch} style={styles.form}>
          <div style={styles.inputWrap}>
            <svg style={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your city or location (e.g. New York, Chicago)"
              style={styles.input}
              disabled={loading}
              autoFocus
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={styles.clearBtn}
              >
                ×
              </button>
            )}
          </div>
          <button type="submit" style={styles.searchBtn} disabled={loading || !query.trim()}>
            {loading ? (
              <span style={styles.spinner} />
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                Analyze
              </>
            )}
          </button>
        </form>

        {/* Quick links */}
        <div style={styles.quickLinks}>
          {['New York', 'Chicago', 'Los Angeles', 'Houston'].map((city) => (
            <button
              key={city}
              style={styles.quickBtn}
              onClick={() => { setQuery(city); }}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Feature pills */}
        <div style={styles.features}>
          {[
            { icon: '🧠', label: 'Random Forest ML' },
            { icon: '⬡', label: 'K-Means Clustering' },
            { icon: '🗺', label: 'GIS Heatmaps' },
            { icon: '🚔', label: 'Patrol Optimization' },
          ].map((f) => (
            <div key={f.label} style={styles.featurePill}>
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        Built with FastAPI · React · Scikit-learn · Leaflet.js
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--navy)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'auto',
    padding: '40px 20px',
  },
  grid: {
    position: 'absolute', inset: 0, pointerEvents: 'none',
    backgroundImage: `
      linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
    `,
    backgroundSize: '48px 48px',
  },
  orb: {
    position: 'absolute', width: 400, height: 400,
    borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none',
  },
  center: {
    position: 'relative', zIndex: 1,
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    maxWidth: 680, width: '100%', textAlign: 'center',
    animation: 'fadeIn 0.7s ease forwards',
  },
  badge: {
    display: 'inline-flex', alignItems: 'center', gap: 8,
    padding: '5px 14px', borderRadius: 99,
    background: 'rgba(59,130,246,0.1)',
    border: '1px solid rgba(59,130,246,0.25)',
    color: 'var(--neon-bright)',
    fontSize: 11, fontFamily: 'var(--font-mono)',
    letterSpacing: '0.08em', marginBottom: 28,
  },
  badgeDot: {
    width: 6, height: 6, borderRadius: '50%',
    background: 'var(--green)',
    display: 'inline-block',
    animation: 'pulse 2s infinite',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(48px, 8vw, 80px)',
    fontWeight: 800, lineHeight: 1.0,
    color: 'var(--text-primary)', marginBottom: 20,
    letterSpacing: '-0.03em',
  },
  titleAccent: {
    background: 'linear-gradient(135deg, #3b82f6, #7c3aed)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  desc: {
    fontSize: 'clamp(14px, 2vw, 17px)',
    color: 'var(--text-secondary)', lineHeight: 1.65,
    maxWidth: 520, marginBottom: 40,
  },
  form: {
    display: 'flex', gap: 10, width: '100%',
    maxWidth: 580, marginBottom: 16,
  },
  inputWrap: {
    flex: 1, position: 'relative', display: 'flex', alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute', left: 14, width: 18, height: 18,
    color: 'var(--text-muted)', pointerEvents: 'none', flexShrink: 0,
  },
  input: {
    width: '100%',
    padding: '14px 40px 14px 44px',
    background: 'rgba(10,22,40,0.9)',
    border: '1px solid rgba(80,150,255,0.2)',
    borderRadius: 10,
    color: 'var(--text-primary)',
    fontSize: 15, fontFamily: 'var(--font-body)',
    outline: 'none', transition: 'border-color 0.2s',
  },
  clearBtn: {
    position: 'absolute', right: 12,
    background: 'none', border: 'none',
    color: 'var(--text-muted)', fontSize: 20,
    cursor: 'pointer', lineHeight: 1,
  },
  searchBtn: {
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #3b82f6, #7c3aed)',
    border: 'none', borderRadius: 10,
    color: '#fff', fontSize: 14, fontWeight: 600,
    fontFamily: 'var(--font-body)',
    cursor: 'pointer', whiteSpace: 'nowrap',
    display: 'flex', alignItems: 'center', gap: 8,
    transition: 'opacity 0.2s',
  },
  spinner: {
    width: 16, height: 16, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    display: 'inline-block',
    animation: 'spin 0.8s linear infinite',
  },
  quickLinks: {
    display: 'flex', gap: 8, flexWrap: 'wrap',
    justifyContent: 'center', marginBottom: 40,
  },
  quickBtn: {
    padding: '5px 14px', background: 'transparent',
    border: '1px solid rgba(80,150,255,0.15)',
    borderRadius: 99, color: 'var(--text-muted)',
    fontSize: 12, fontFamily: 'var(--font-mono)',
    cursor: 'pointer', transition: 'all 0.2s',
  },
  features: {
    display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center',
  },
  featurePill: {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '7px 14px',
    background: 'rgba(15,31,56,0.8)',
    border: '1px solid rgba(80,150,255,0.1)',
    borderRadius: 8, fontSize: 12,
    color: 'var(--text-secondary)',
  },
  footer: {
    position: 'relative', zIndex: 1,
    marginTop: 48, fontSize: 11,
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-muted)',
    letterSpacing: '0.06em',
  },
};
