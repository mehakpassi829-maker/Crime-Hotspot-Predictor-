// components/Navbar/Navbar.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../../store';
import toast from 'react-hot-toast';
import { predictionService } from '../../services/predictionService';

export default function Navbar() {
  const navigate       = useNavigate();
  const location       = useStore((s) => s.location);
  const activeLayers   = useStore((s) => s.activeLayers);
  const toggleLayer    = useStore((s) => s.toggleLayer);
  const loadHotspots   = useStore((s) => s.loadHotspots);
  const loadPatrol     = useStore((s) => s.loadPatrol);

  const handleToggle = async (layer) => {
    toggleLayer(layer);
    if (layer === 'clusters' && !activeLayers.clusters) {
      toast.promise(loadHotspots(), { loading: 'Loading hotspots...', success: 'Hotspots loaded', error: 'Failed' });
    }
    if (layer === 'patrol' && !activeLayers.patrol) {
      toast.promise(loadPatrol(), { loading: 'Loading patrol routes...', success: 'Routes loaded', error: 'Failed' });
    }
  };

  const handleRetrain = () => {
    toast.promise(predictionService.retrain(), {
      loading: 'Retraining model...',
      success: (d) => `Trained — ${d.metrics?.accuracy ?? '?'}% accuracy`,
      error: 'Retrain failed',
    });
  };

  const s = styles;
  return (
    <nav style={s.nav}>
      <div style={s.logo} onClick={() => navigate('/')}>
        <div style={s.logoIcon}>🔍</div>
        <div>
          <div style={s.logoTitle}>CrimeHotspot</div>
          <div style={s.logoSub}>ML · GIS · Patrol Intelligence</div>
        </div>
      </div>
      {location && (
        <div style={s.locBadge}>📍 {location.name}</div>
      )}
      <div style={s.spacer} />
      <div style={s.status}><span style={s.dot} /> <span style={s.liveText}>LIVE</span></div>
      {[['heatmap','🌡 Heatmap'],['clusters','⬡ Clusters'],['patrol','🚔 Patrol']].map(([key,label]) => (
        <button key={key} style={{...s.btn,...(activeLayers[key]?s.btnActive:{})}} onClick={() => handleToggle(key)}>{label}</button>
      ))}
      <button style={s.btn} onClick={handleRetrain}>⚙ Retrain</button>
    </nav>
  );
}

const styles = {
  nav: { height:56, background:'var(--navy-2)', borderBottom:'1px solid var(--panel-border)', display:'flex', alignItems:'center', padding:'0 20px', gap:10, flexShrink:0, zIndex:1000 },
  logo: { display:'flex', alignItems:'center', gap:10, cursor:'pointer' },
  logoIcon: { width:32, height:32, background:'linear-gradient(135deg,var(--neon),var(--purple))', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, flexShrink:0 },
  logoTitle: { fontFamily:'var(--font-display)', fontSize:15, fontWeight:700 },
  logoSub: { fontSize:10, color:'var(--text-muted)', fontFamily:'var(--font-mono)', letterSpacing:'0.08em', textTransform:'uppercase' },
  locBadge: { display:'flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:99, background:'rgba(59,130,246,0.1)', border:'1px solid rgba(59,130,246,0.2)', color:'var(--neon-bright)', fontSize:12, fontFamily:'var(--font-mono)' },
  spacer: { flex:1 },
  status: { display:'flex', alignItems:'center', gap:6 },
  dot: { width:7, height:7, borderRadius:'50%', background:'var(--green)', animation:'pulse 2s infinite', display:'inline-block' },
  liveText: { fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-secondary)' },
  btn: { padding:'6px 12px', borderRadius:6, border:'1px solid var(--panel-border)', background:'transparent', color:'var(--text-secondary)', fontSize:12, fontFamily:'var(--font-body)', cursor:'pointer', whiteSpace:'nowrap' },
  btnActive: { background:'var(--neon-glow)', color:'var(--neon-bright)', borderColor:'rgba(96,165,250,0.3)' },
};
