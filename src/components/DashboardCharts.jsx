import React from 'react';
import Chart from 'react-apexcharts';

const parseSheetDate = (dateStr) => {
  if (!dateStr) return null;
  // Handle DD/MM/YYYY or DD/MM/YYYY HH:MM:SS
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (match) {
    return new Date(parseInt(match[3]), parseInt(match[2]) - 1, parseInt(match[1]));
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
};

export const MonthlyServicesChart = ({ data = [] }) => {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const monthlyData = new Array(12).fill(0);

  data.forEach(row => {
    const dateStr = row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'];
    const date = parseSheetDate(dateStr);
    if (date) {
      monthlyData[date.getMonth()] += 1;
    }
  });

  // Filter only months with data for better visualization or show last 5
  const chartCategories = months;
  const chartSeries = monthlyData;

  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
    colors: ['#2E3192'],
    dataLabels: { enabled: false },
    xaxis: { categories: chartCategories, labels: { style: { colors: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Atendimentos', data: chartSeries }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};

export const DailyAttendanceChart = ({ data = [] }) => {
  const dailyMap = {};
  data.forEach(row => {
    const dateStr = row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'];
    const date = parseSheetDate(dateStr);
    if (date) {
      const key = date.getDate().toString().padStart(2, '0');
      dailyMap[key] = (dailyMap[key] || 0) + 1;
    }
  });

  const categories = Object.keys(dailyMap).sort();
  const seriesData = categories.map(cat => dailyMap[cat]);

  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '50%' } },
    colors: ['#ED1C24'],
    dataLabels: { enabled: false },
    xaxis: { categories, labels: { style: { colors: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' }
  };

  const series = [{ name: 'Atendimentos', data: seriesData }];

  return <Chart options={options} series={series} type="bar" height="300" />;
};
