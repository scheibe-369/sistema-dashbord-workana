import React from 'react';
import Chart from 'react-apexcharts';

export const MonthlyServicesChart = () => {
  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
    colors: ['#3b82f6'],
    dataLabels: { enabled: false },
    xaxis: { categories: ['Nov', 'Dez', 'Jan', 'Fev', 'Mar'], labels: { style: { colors: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Serviços', data: [44, 55, 41, 64, 22] }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};

export const DailyAttendanceChart = () => {
  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '50%' } },
    colors: ['#ec4899'],
    dataLabels: { enabled: false },
    xaxis: { categories: ['01', '02', '03', '04', '05', '06', '07'], labels: { style: { colors: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Atendimentos', data: [31, 40, 28, 51, 42, 109, 100] }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};
