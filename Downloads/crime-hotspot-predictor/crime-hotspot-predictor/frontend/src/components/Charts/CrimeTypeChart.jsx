// components/Charts/CrimeTypeChart.jsx — Doughnut chart: crime type distribution
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import useStore from '../../store';

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = ['#f59e0b','#ef4444','#8b5cf6','#3b82f6','#f97316','#ec4899'];

export default function CrimeTypeChart() {
  const stats = useStore((s) => s.stats);
  const byType = stats?.by_type ?? {};
  const labels = Object.keys(byType);
  const values = Object.values(byType);

  if (!labels.length) return <p style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>Loading...</p>;

  return (
    <div style={{ position: 'relative', height: 190 }}>
      <Doughnut
        data={{
          labels,
          datasets: [{
            data: values,
            backgroundColor: COLORS.map(c => c + 'cc'),
            borderColor: COLORS,
            borderWidth: 1,
            hoverOffset: 6,
          }],
        }}
        options={{
          responsive: true, maintainAspectRatio: false,
          cutout: '60%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#94a3b8', font: { size: 10, family: "'Outfit'" }, padding: 8, boxWidth: 10, boxHeight: 10 },
            },
          },
        }}
      />
    </div>
  );
}
