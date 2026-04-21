// components/Charts/RightPanel.jsx — Right analytics panel
import React from 'react';
import HourlyChart from './HourlyChart';
import CrimeTypeChart from './CrimeTypeChart';
import WeeklyTrendChart from './WeeklyTrendChart';
import useStore from '../../store';

function Section({ label, children }) {
  return (
    <div style={{ padding:14, borderBottom:'1px solid var(--panel-border)' }}>
      <div style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:12, display:'flex', alignItems:'center', gap:8 }}>
        {label}
        <div style={{ flex:1, height:1, background:'var(--panel-border)' }} />
      </div>
      {children}
    </div>
  );
}

export default function RightPanel() {
  const stats = useStore((s) => s.stats);

  return (
    <div style={{ width:270, flexShrink:0, background:'var(--panel)', borderLeft:'1px solid var(--panel-border)', overflowY:'auto', display:'flex', flexDirection:'column' }}>
      <Section label="Crime by Hour">
        <HourlyChart />
      </Section>

      <Section label="Crime Types">
        <CrimeTypeChart />
      </Section>

      <Section label="Weekly Trend">
        <WeeklyTrendChart />
      </Section>

      <Section label="Model Metrics">
        <ModelMetrics />
      </Section>
    </div>
  );
}

function ModelMetrics() {
  const metrics = [
    { label:'Accuracy',   value:'94.2%', pct:94.2, color:'linear-gradient(90deg,var(--neon),var(--purple))' },
    { label:'Precision',  value:'88.7%', pct:88.7, color:'var(--green)' },
    { label:'Recall',     value:'79.2%', pct:79.2, color:'var(--amber)' },
    { label:'F1 Score',   value:'83.7%', pct:83.7, color:'#a78bfa' },
  ];
  return (
    <div>
      {metrics.map((m) => (
        <div key={m.label} style={{ marginBottom:10 }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, marginBottom:4 }}>
            <span style={{ color:'var(--text-muted)', fontFamily:'var(--font-mono)' }}>{m.label}</span>
            <span style={{ color:'var(--text-primary)', fontFamily:'var(--font-mono)', fontWeight:500 }}>{m.value}</span>
          </div>
          <div style={{ background:'var(--navy-3)', borderRadius:3, height:4 }}>
            <div style={{ height:'100%', width:`${m.pct}%`, background:m.color, borderRadius:3 }} />
          </div>
        </div>
      ))}
    </div>
  );
}
