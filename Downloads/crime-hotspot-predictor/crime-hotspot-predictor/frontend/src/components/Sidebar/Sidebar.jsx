import React from 'react';
import useStore from '../../store';
import StatCards from './StatCards';
import FilterPanel from './FilterPanel';
import toast from 'react-hot-toast';

export default function Sidebar() {
  const hotspots     = useStore((s) => s.hotspots);
  const patrolRoutes = useStore((s) => s.patrolRoutes);
  const loadHeatmap  = useStore((s) => s.loadHeatmap);
  const generatePatrol = useStore((s) => s.generatePatrol);
  const detectHotspots = useStore((s) => s.detectHotspots);
  const location     = useStore((s) => s.location);
  const patrolLoading = useStore((s) => s.patrolLoading);

  const handleApplyFilters = (filters) => {
    const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v !== '' && v !== null));
    toast.promise(loadHeatmap(params), { loading: 'Filtering...', success: 'Heatmap updated', error: 'Failed' });
  };

  const handleGeneratePatrol = () => {
    const payload = location ? { location: location.name, lat: location.lat, lng: location.lng } : {};
    toast.promise(generatePatrol(payload), { loading: 'Optimizing routes...', success: 'Routes generated', error: 'Failed' });
  };

  const riskColor = (r) => r === 'high' ? '#f87171' : r === 'medium' ? '#fbbf24' : '#4ade80';

  return (
    <aside style={styles.aside}>
      <Section label="Live Statistics"><StatCards /></Section>

      <Section label="Filters">
        <FilterPanel onApply={handleApplyFilters} />
      </Section>

      <Section label="Patrol Routes">
        {patrolRoutes.length === 0
          ? <p style={{fontSize:12,color:'var(--text-muted)'}}>No routes generated yet.</p>
          : patrolRoutes.map((r) => (
            <div key={r.id} style={styles.routeItem}>
              <div style={{...styles.routeNum, background:riskColor(r.risk_level)}}>{r.id}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:500}}>{r.name}</div>
                <div style={{fontSize:11,color:'var(--text-muted)',fontFamily:'var(--font-mono)'}}>{r.distance_km}km · {r.est_minutes}min · {r.num_stops} stops</div>
              </div>
              <span style={{fontSize:10,padding:'2px 7px',borderRadius:4,fontFamily:'var(--font-mono)',background:`${riskColor(r.risk_level)}20`,color:riskColor(r.risk_level),border:`1px solid ${riskColor(r.risk_level)}40`}}>{r.risk_level}</span>
            </div>
          ))
        }
        <button style={{...styles.actionBtn, marginTop:8}} onClick={handleGeneratePatrol} disabled={patrolLoading}>
          {patrolLoading ? '⏳ Generating...' : '🗺 Optimize Routes'}
        </button>
      </Section>

      <Section label="Top Risk Zones">
        {hotspots.slice(0,6).map((h,i) => {
          const max = hotspots[0]?.crime_count || 1;
          const pct = Math.round((h.crime_count / max) * 100);
          const color = riskColor(h.risk_level);
          return (
            <div key={i} style={{marginBottom:10}}>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:3}}>
                <span style={{color:'var(--text-secondary)'}}>{h.area_name || `Zone ${h.cluster_id}`}</span>
                <span style={{color,fontFamily:'var(--font-mono)',fontSize:11}}>{h.crime_count}</span>
              </div>
              <div style={{background:'var(--navy-3)',borderRadius:3,height:4}}>
                <div style={{height:'100%',width:`${pct}%`,background:color,borderRadius:3,transition:'width 0.5s'}} />
              </div>
            </div>
          );
        })}
      </Section>
    </aside>
  );
}

function Section({ label, children }) {
  return (
    <div style={{padding:16,borderBottom:'1px solid var(--panel-border)'}}>
      <div style={{fontFamily:'var(--font-mono)',fontSize:10,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'0.12em',marginBottom:12,display:'flex',alignItems:'center',gap:8}}>
        {label}
        <div style={{flex:1,height:1,background:'var(--panel-border)'}} />
      </div>
      {children}
    </div>
  );
}

const styles = {
  aside: { width:290, flexShrink:0, background:'var(--panel)', borderRight:'1px solid var(--panel-border)', overflowY:'auto', display:'flex', flexDirection:'column' },
  routeItem: { display:'flex', alignItems:'center', gap:10, padding:'8px 10px', background:'var(--navy-3)', border:'1px solid var(--panel-border)', borderRadius:6, marginBottom:6, cursor:'pointer' },
  routeNum: { width:22, height:22, borderRadius:'50%', color:'var(--navy)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, fontWeight:700, flexShrink:0 },
  actionBtn: { width:'100%', padding:'9px 12px', borderRadius:8, border:'1px solid rgba(34,197,94,0.3)', background:'rgba(34,197,94,0.1)', color:'var(--green)', fontSize:13, fontFamily:'var(--font-body)', cursor:'pointer', fontWeight:500 },
};
