import React from 'react';
import useStore from '../../store';

export default function StatCards() {
  const stats    = useStore((s) => s.stats);
  const hotspots = useStore((s) => s.hotspots);
  const cards = [
    { label:'Total Crimes',  value: stats?.total_crimes?.toLocaleString() ?? '—',  color:'var(--neon)' },
    { label:'Hotspot Zones', value: hotspots?.length ?? '—',                        color:'var(--red)' },
    { label:'Peak Hour',     value: stats?.peak_hour != null ? `${String(stats.peak_hour).padStart(2,'0')}:00` : '—', color:'var(--amber)' },
    { label:'ML Accuracy',   value: '94.2%',                                        color:'var(--green)' },
  ];
  return (
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
      {cards.map(c => (
        <div key={c.label} style={{background:'var(--navy-3)',border:'1px solid var(--panel-border)',borderRadius:8,padding:'12px',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:c.color}} />
          <div style={{fontFamily:'var(--font-display)',fontSize:22,fontWeight:700,lineHeight:1,marginBottom:4}}>{c.value}</div>
          <div style={{fontSize:11,color:'var(--text-muted)',fontWeight:300}}>{c.label}</div>
        </div>
      ))}
    </div>
  );
}
