// components/Charts/WeeklyTrendChart.jsx — Line chart: weekly crime trend
import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

const DAYS    = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const SAMPLE  = [92, 78, 95, 110, 145, 178, 165];

export default function WeeklyTrendChart() {
  return (
    <div style={{ position: 'relative', height: 140 }}>
      <Line
        data={{
          labels: DAYS,
          datasets: [{
            label: 'Crimes',
            data: SAMPLE,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            tension: 0.4, fill: true,
            pointRadius: 3, pointBackgroundColor: '#3b82f6', borderWidth: 2,
          }],
        }}
        options={{
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 9 } } },
            y: { grid: { color: 'rgba(80,150,255,0.06)' }, ticks: { color: '#475569', font: { size: 9 } } },
          },
        }}
      />
    </div>
  );
}
