import React from 'react';
import Chart from 'react-apexcharts';

export const MonthlyServicesChart = () => {
  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
    colors: ['#2E3192'],
    dataLabels: { enabled: false },
    xaxis: { categories: ['Nov', 'Dez', 'Jan', 'Fev', 'Mar'], labels: { style: { colors: '#94a3b8' } } },
    yaxis: { labels: { style: { colors: '#94a3b8' } } },
    grid: { borderColor: '#1e293b', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Serviços', data: [44, 55, 41, 64, 22] }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};

export const DailyAttendanceChart = () => {
  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '50%' } },
    colors: ['#ED1C24'],
    dataLabels: { enabled: false },
    xaxis: { categories: ['01', '02', '03', '04', '05', '06', '07'], labels: { style: { colors: '#94a3b8' } } },
    yaxis: { labels: { style: { colors: '#94a3b8' } } },
    grid: { borderColor: '#1e293b', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Atendimentos', data: [31, 40, 28, 51, 42, 109, 100] }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};
