import React from 'react';
import Chart from 'react-apexcharts';

export const parseSheetDate = (dateStr) => {
  if (!dateStr) return null;
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (match) {
    return new Date(parseInt(match[3]), parseInt(match[2]) - 1, parseInt(match[1]));
  }
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
};

export const isAttended = (row) =>
  String(row['Houve atendimentos?'] || '').trim().toUpperCase() === 'SIM';

export const getQty = (row) => parseInt(row['QUANTOS ATENDIMENTOS?']) || 0;

const getDate = (row) =>
  row['DATA DE FINAL DE PLANTÃO'] || row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'];

export const MonthlyServicesChart = ({ data = [] }) => {
  const allMonths = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const monthlyCount = new Array(12).fill(0);
  
  const attendedRows = data.filter(isAttended);
  const useAttendance = attendedRows.length > 0;
  const sourceRows = useAttendance ? attendedRows : data;

  sourceRows.forEach(row => {
    const date = parseSheetDate(getDate(row));
    if (date) {
      monthlyCount[date.getMonth()] += useAttendance ? getQty(row) : 1;
    }
  });

  const filtered = allMonths
    .map((label, i) => ({ label, value: monthlyCount[i] }))
    .filter(m => m.value > 0);

  if (filtered.length === 0) {
    return <p className="text-zinc-500 italic text-sm mt-8 text-center">Nenhum registro no período.</p>;
  }

  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
    colors: ['#2E3192'],
    dataLabels: { enabled: false },
    xaxis: { categories: filtered.map(m => m.label), labels: { style: { colors: '#71717a' } }, title: { text: useAttendance ? 'Atendimentos' : 'Vistorias', style: { color: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' },
    tooltip: { theme: 'dark' }
  };

  return <Chart options={options} series={[{ name: useAttendance ? 'Atendimentos' : 'Vistorias', data: filtered.map(m => m.value) }]} type="bar" height="300" />;
};

export const DailyAttendanceChart = ({ data = [] }) => {
  const attendedRows = data.filter(isAttended);
  const useAttendance = attendedRows.length > 0;
  const sourceRows = useAttendance ? attendedRows : data;

  const dailyMap = {};
  sourceRows.forEach(row => {
    const date = parseSheetDate(getDate(row));
    if (date) {
      const key = date.getDate().toString().padStart(2, '0');
      dailyMap[key] = (dailyMap[key] || 0) + (useAttendance ? getQty(row) : 1);
    }
  });

  const categories = Object.keys(dailyMap).sort();
  const seriesData = categories.map(cat => dailyMap[cat]);

  if (seriesData.length === 0) {
    return <p className="text-zinc-500 italic text-sm mt-8 text-center">Nenhum registro no período.</p>;
  }

  const options = {
    chart: { type: 'bar', toolbar: { show: false }, background: 'transparent' },
    plotOptions: { bar: { horizontal: false, borderRadius: 4, columnWidth: '50%' } },
    colors: ['#ED1C24'],
    dataLabels: { enabled: false },
    xaxis: { categories, labels: { style: { colors: '#71717a' } } },
    yaxis: { labels: { style: { colors: '#71717a' } }, title: { text: useAttendance ? 'Atendimentos' : 'Vistorias', style: { color: '#71717a' } } },
    grid: { borderColor: '#27272a', strokeDashArray: 4 },
    theme: { mode: 'dark' },
    tooltip: { theme: 'dark' }
  };

  return <Chart options={options} series={[{ name: useAttendance ? 'Atendimentos' : 'Vistorias', data: seriesData }]} type="bar" height="300" />;
};
