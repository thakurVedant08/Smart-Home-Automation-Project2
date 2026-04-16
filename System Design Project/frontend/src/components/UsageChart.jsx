import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const UsageChart = () => {
    // Simulated energy usage data
    const labels = ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM', '7:00 PM', '9:00 PM'];
    
    const data = {
      labels,
      datasets: [
        {
          label: 'Consumption (kWh)',
          data: [12, 19, 3, 5, 22, 33, 15],
          borderColor: '#0ea5e9',
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return null;
            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
            gradient.addColorStop(0, 'rgba(14, 165, 233, 0)');
            gradient.addColorStop(1, 'rgba(14, 165, 233, 0.2)');
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointBorderWidth: 4,
          pointBackgroundColor: '#0ea5e9',
          pointBorderColor: '#fff',
          pointHoverRadius: 6
        },
      ],
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
            backgroundColor: '#0f172a',
            titleFont: { size: 14, weight: 'bold' },
            padding: 12,
            cornerRadius: 12,
            displayColors: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            display: false,
            drawBorder: false
          },
          ticks: {
            color: '#94a3b8',
            font: { size: 10 }
          }
        },
        x: {
          grid: {
            display: false,
            drawBorder: false
          },
          ticks: {
            color: '#94a3b8',
            font: { size: 10 }
          }
        },
      },
    };

    return <Line options={options} data={data} />;
};

export default UsageChart;
