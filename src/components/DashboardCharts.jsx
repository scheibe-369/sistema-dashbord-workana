import React from 'react';
import Chart from 'react-apexcharts';

export const MonthlyServicesChart = ({ data = [] }) => {
  // Process data for monthly services
  // Expects data to have a column that can be mapped to months
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const monthlyData = new Array(12).fill(0);

  data.forEach(row => {
    // Basic date parsing - adjust based on actual sheet format
    const dateStr = row['Data do Plantão'] || row['Data'];
    if (dateStr) {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        monthlyData[date.getMonth()] += 1;
      }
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
  // Process data for daily attendance (last 7-15 days or current month)
  const dailyMap = {};
  data.forEach(row => {
    const dateStr = row['Data do Plantão'] || row['Data'];
    if (dateStr) {
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        const key = date.getDate().toString().padStart(2, '0');
        dailyMap[key] = (dailyMap[key] || 0) + 1;
      }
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
