// components/common/Loader.jsx — Full-screen loading overlay
import React, { useState, useEffect } from 'react';

const MESSAGES = [
  'Loading crime dataset...',
  'Running K-Means clustering...',
  'Computing heatmap layers...',
  'Generating patrol routes...',
  'System ready.',
];

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [msgIdx, setMsgIdx]     = useState(0);

  useEffect(() => {
    const steps = [15, 35, 55, 78, 100];
    let i = 0;
    const id = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i]);
        setMsgIdx(i);
        i++;
      } else {
        clearInterval(id);
        setTimeout(onDone, 400);
      }
    }, 380);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <div style={styles.overlay}>
      <div style={styles.gridBg} />
      <div style={styles.orb1} />
      <div style={styles.orb2} />
      <div style={styles.box}>
        <div style={styles.logoText}>Crime<span style={styles.accent}>Hotspot</span></div>
        <div style={styles.logoSub}>Predictor</div>
        <div style={styles.barWrap}>
          <div style={{ ...styles.bar, width: `${progress}%` }} />
        </div>
        <div style={styles.msg}>{MESSAGES[msgIdx]}</div>
        <div style={styles.pct}>{progress}%</div>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position:'fixed', inset:0, background:'var(--navy)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' },
  gridBg: { position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(59,130,246,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.04) 1px,transparent 1px)', backgroundSize:'48px 48px', pointerEvents:'none' },
  orb1: { position:'absolute', top:'15%', left:'10%', width:400, height:400, borderRadius:'50%', background:'rgba(59,130,246,0.08)', filter:'blur(80px)', pointerEvents:'none' },
  orb2: { position:'absolute', bottom:'20%', right:'10%', width:500, height:500, borderRadius:'50%', background:'rgba(124,58,237,0.07)', filter:'blur(100px)', pointerEvents:'none' },
  box: { position:'relative', zIndex:1, textAlign:'center' },
  logoText: { fontFamily:'var(--font-display)', fontSize:42, fontWeight:800, letterSpacing:'-0.03em', color:'var(--text-primary)' },
  accent: { background:'linear-gradient(135deg,#3b82f6,#7c3aed)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  logoSub: { fontFamily:'var(--font-display)', fontSize:18, fontWeight:400, color:'var(--text-muted)', letterSpacing:'0.18em', textTransform:'uppercase', marginBottom:32 },
  barWrap: { width:280, height:3, background:'var(--navy-3)', borderRadius:99, overflow:'hidden', margin:'0 auto 12px' },
  bar: { height:'100%', background:'linear-gradient(90deg,var(--neon),var(--purple))', borderRadius:99, transition:'width 0.38s ease' },
  msg: { fontFamily:'var(--font-mono)', fontSize:12, color:'var(--text-muted)', letterSpacing:'0.06em', marginBottom:8 },
  pct: { fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-muted)', opacity:0.6 },
};
