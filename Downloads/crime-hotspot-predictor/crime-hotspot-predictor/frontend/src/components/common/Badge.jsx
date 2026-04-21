// components/common/Badge.jsx — Risk level badge
import React from 'react';

const CONFIG = {
  high:   { bg:'rgba(239,68,68,0.15)',   color:'#f87171', border:'rgba(239,68,68,0.3)'   },
  medium: { bg:'rgba(245,158,11,0.15)',  color:'#fbbf24', border:'rgba(245,158,11,0.3)'  },
  low:    { bg:'rgba(34,197,94,0.15)',   color:'#4ade80', border:'rgba(34,197,94,0.3)'   },
};

export default function Badge({ risk }) {
  const cfg = CONFIG[risk] ?? CONFIG.low;
  return (
    <span style={{ fontSize:10, padding:'2px 8px', borderRadius:4, fontFamily:'var(--font-mono)', background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}` }}>
      {risk}
    </span>
  );
}
