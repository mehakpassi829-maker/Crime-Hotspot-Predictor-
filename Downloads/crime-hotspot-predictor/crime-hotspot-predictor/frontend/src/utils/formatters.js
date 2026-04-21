// utils/formatters.js — Number, date, and string formatters

export const fmt = {
  number:  (n) => (n != null ? Number(n).toLocaleString() : '—'),
  pct:     (n) => (n != null ? `${Number(n).toFixed(1)}%` : '—'),
  km:      (n) => (n != null ? `${Number(n).toFixed(2)} km` : '—'),
  hour:    (h) => (h != null ? `${String(h).padStart(2, '0')}:00` : '—'),
  date:    (d) => d ? new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—',
  riskColor: (r) => r === 'high' ? '#f87171' : r === 'medium' ? '#fbbf24' : '#4ade80',
};
