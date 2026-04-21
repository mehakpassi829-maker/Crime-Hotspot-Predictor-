// pages/Dashboard.jsx — Main dashboard: Map + Sidebar + Right panel
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import MapView from '../components/Map/MapView';
import HourlyChart from '../components/Charts/HourlyChart';
import CrimeTypeChart from '../components/Charts/CrimeTypeChart';
import WeeklyTrendChart from '../components/Charts/WeeklyTrendChart';
import Loader from '../components/common/Loader';

export default function Dashboard() {
  const navigate      = useNavigate();
  const location      = useStore((s) => s.location);
  const loadStats     = useStore((s) => s.loadStats);
  const loadHeatmap   = useStore((s) => s.loadHeatmap);
  const loadHotspots  = useStore((s) => s.loadHotspots);
  const [ready, setReady] = useState(false);

  // Redirect to landing if no location set
  useEffect(() => {
    if (!location) { navigate('/'); return; }
    // Load all data after location is set
    Promise.allSettled([loadStats(), loadHeatmap(), loadHotspots()]);
  }, [location]);

  if (!ready) return <Loader onDone={() => setReady(true)} />;

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.body}>
        <Sidebar />
        <main style={styles.main}>
          <MapView />
        </main>
        <RightPanel />
      </div>
    </div>
  );
}

function RightPanel() {
  const Section = ({ label, children }) => (
    <div style={{ padding: 14, borderBottom: '1px solid var(--panel-border)' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        {label}
        <div style={{ flex: 1, height: 1, background: 'var(--panel-border)' }} />
      </div>
      {children}
    </div>
  );

  return (
    <aside style={styles.rightPanel}>
      <Section label="Crime by Hour">
        <HourlyChart />
      </Section>
      <Section label="Crime Types">
        <CrimeTypeChart />
      </Section>
      <Section label="Weekly Trend">
        <WeeklyTrendChart />
      </Section>
      <Section label="ML Model">
        <MLPanel />
      </Section>
    </aside>
  );
}

function MLPanel() {
  const bars = [
    { label: 'Confidence', value: 91.4, color: 'linear-gradient(90deg,var(--neon),var(--purple))' },
    { label: 'Precision',  value: 88.7, color: 'var(--green)' },
    { label: 'Recall',     value: 79.2, color: 'var(--amber)' },
  ];
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 10 }}>
        <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>K-Means K</span>
        <span style={{ color: 'var(--neon)', fontFamily: 'var(--font-mono)' }}>K=8</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 12 }}>
        <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Random Forest</span>
        <span style={{ color: 'var(--green)', fontFamily: 'var(--font-mono)' }}>Active</span>
      </div>
      {bars.map((b) => (
        <div key={b.label} style={{ marginBottom: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginBottom: 4 }}>
            <span>{b.label}</span><span>{b.value}%</span>
          </div>
          <div style={{ background: 'var(--navy-3)', borderRadius: 3, height: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${b.value}%`, background: b.color, borderRadius: 3, transition: 'width 1s ease' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  page: { height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  body: { flex: 1, display: 'flex', overflow: 'hidden' },
  main: { flex: 1, position: 'relative', overflow: 'hidden' },
  rightPanel: {
    width: 270, flexShrink: 0,
    background: 'var(--panel)',
    borderLeft: '1px solid var(--panel-border)',
    overflowY: 'auto', display: 'flex', flexDirection: 'column',
  },
};
