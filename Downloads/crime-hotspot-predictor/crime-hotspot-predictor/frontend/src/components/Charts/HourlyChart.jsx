// components/Charts/HourlyChart.jsx — Bar chart: crimes by hour of day
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip } from 'chart.js';
import useStore from '../../store';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

export default function HourlyChart() {
  const stats = useStore((s) => s.stats);
  const byHour = stats?.by_hour ?? {};

  const labels = Array.from({ length: 24 }, (_, i) => i % 6 === 0 ? `${i}h` : '');
  const data   = Array.from({ length: 24 }, (_, i) => byHour[i] ?? 0);

  const bgColors = data.map((_, i) =>
    i >= 22 || i < 4  ? 'rgba(239,68,68,0.7)'
    : i >= 18          ? 'rgba(245,158,11,0.7)'
    :                    'rgba(59,130,246,0.5)'
  );

  return (
    <div style={{ position: 'relative', height: 150 }}>
      <Bar
        data={{ labels, datasets: [{ data, backgroundColor: bgColors, borderWidth: 0, borderRadius: 2 }] }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 9, family: "'DM Mono'" } } },
            y: { grid: { color: 'rgba(80,150,255,0.06)' }, ticks: { color: '#475569', font: { size: 9 } } },
          },
        }}
      />
    </div>
  );
}
