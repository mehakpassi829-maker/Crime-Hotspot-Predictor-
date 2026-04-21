import React from 'react';
import useStore from '../../store';

const CRIME_TYPES   = ['', 'Theft', 'Assault', 'Burglary', 'Vandalism', 'Drug Offense', 'Robbery'];
const TIME_PERIODS  = ['', 'day', 'evening', 'night'];
const BOROUGHS      = ['', 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'];

export default function FilterPanel({ onApply }) {
  const filters    = useStore((s) => s.filters);
  const setFilter  = useStore((s) => s.setFilter);
  const resetFilters = useStore((s) => s.resetFilters);

  const handleApply = () => { if (onApply) onApply(filters); };

  const sel = { width:'100%', background:'var(--navy-3)', border:'1px solid var(--panel-border)', borderRadius:6, color:'var(--text-primary)', padding:'7px 10px', fontSize:13, fontFamily:'var(--font-body)', outline:'none', marginBottom:10 };

  return (
    <div>
      <div style={{fontSize:11,color:'var(--text-muted)',fontFamily:'var(--font-mono)',marginBottom:4}}>CRIME TYPE</div>
      <select style={sel} value={filters.crime_type} onChange={e => setFilter('crime_type', e.target.value)}>
        {CRIME_TYPES.map(t => <option key={t} value={t}>{t || 'All Types'}</option>)}
      </select>

      <div style={{fontSize:11,color:'var(--text-muted)',fontFamily:'var(--font-mono)',marginBottom:4}}>TIME PERIOD</div>
      <select style={sel} value={filters.time_period} onChange={e => setFilter('time_period', e.target.value)}>
        {TIME_PERIODS.map(t => <option key={t} value={t}>{t ? t.charAt(0).toUpperCase()+t.slice(1) : 'All Times'}</option>)}
      </select>

      <div style={{fontSize:11,color:'var(--text-muted)',fontFamily:'var(--font-mono)',marginBottom:4}}>BOROUGH</div>
      <select style={sel} value={filters.borough} onChange={e => setFilter('borough', e.target.value)}>
        {BOROUGHS.map(b => <option key={b} value={b}>{b || 'All Boroughs'}</option>)}
      </select>

      <div style={{display:'flex',gap:8}}>
        <button onClick={handleApply}  style={{...btn, flex:1, background:'var(--neon-glow)', color:'var(--neon-bright)', borderColor:'rgba(96,165,250,0.3)'}}>Apply</button>
        <button onClick={resetFilters} style={{...btn, flex:1}}>Reset</button>
      </div>
    </div>
  );
}

const btn = { padding:'8px 12px', borderRadius:6, border:'1px solid var(--panel-border)', background:'transparent', color:'var(--text-secondary)', fontSize:12, fontFamily:'var(--font-body)', cursor:'pointer' };
