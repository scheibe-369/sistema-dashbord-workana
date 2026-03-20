import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { MonthlyServicesChart, DailyAttendanceChart } from '../components/DashboardCharts';
import { googleSheetsService } from '../services/googleSheets';
import { supabase } from '../lib/supabase';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [error, setError] = useState(null);
  const [clientInfo, setClientInfo] = useState({ name: 'Carregando...' });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    initDashboard();
  }, []);

  // Apply date filter whenever data or dateRange changes
  useEffect(() => {
    if (data.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...data];

    if (dateRange.start || dateRange.end) {
      filtered = data.filter(row => {
        const dateStr = row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'];
        if (!dateStr) return false;
        
        const rowDate = parseDate(dateStr);
        if (!rowDate || isNaN(rowDate.getTime())) return false;

        if (dateRange.start) {
          const startDate = new Date(dateRange.start + 'T00:00:00');
          if (rowDate < startDate) return false;
        }
        if (dateRange.end) {
          const endDate = new Date(dateRange.end + 'T23:59:59');
          if (rowDate > endDate) return false;
        }
        return true;
      });
    }

    setFilteredData(filtered);
  }, [data, dateRange]);

  const parseDate = (dateStr) => {
    if (!dateStr) return null;
    // Try DD/MM/YYYY or DD/MM/YYYY HH:MM:SS format (Brazilian)
    const brMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (brMatch) {
      return new Date(parseInt(brMatch[3]), parseInt(brMatch[2]) - 1, parseInt(brMatch[1]));
    }
    // Fallback to native Date parsing
    return new Date(dateStr);
  };

  const initDashboard = async () => {
    try {
      let accessKey = searchParams.get('key');
      let resolvedName = null;

      // If no access key in URL, get it from the logged-in user's client record
      if (!accessKey) {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setError('Sessão expirada. Faça login novamente.');
          setLoading(false);
          return;
        }

        const { data: clientData, error: clientError } = await supabase
          .from('clients')
          .select('access_key, company_name')
          .eq('profile_id', user.id)
          .single();

        if (clientError || !clientData?.access_key) {
          setError('Sua conta não possui um dashboard configurado. Contate o administrador.');
          setLoading(false);
          return;
        }

        accessKey = clientData.access_key;
        resolvedName = clientData.company_name?.toUpperCase() || null;
      } else {
        // Key from URL: fetch company name from DB using access_key
        const { data: clientData } = await supabase
          .from('clients')
          .select('company_name')
          .eq('access_key', accessKey)
          .single();
        resolvedName = clientData?.company_name?.toUpperCase() || null;
      }

      if (resolvedName) setClientInfo({ name: resolvedName });

      const result = await googleSheetsService.fetchClientData(accessKey);
      setData(result);
      setFilteredData(result);

      // Only use sheet data for name if we couldn't get it from DB
      if (!resolvedName) {
        if (result.length > 0) {
          const workspace = result[0]['LOCAL DE TRABALHO ¹'] || result[0]['Local de Trabalho'] || result[0]['Unidade'] || 'Dashboard';
          setClientInfo({ name: workspace.toUpperCase() });
        } else {
          setClientInfo({ name: 'Sem Dados' });
        }
      }
    } catch (err) {
      console.error('Dashboard init error:', err);
      setError('Erro ao carregar dados. Verifique sua chave de acesso.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleDateChange = (field, value) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const clearDateFilter = () => {
    setDateRange({ start: '', end: '' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#3b82f6] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-400 font-medium">Carregando Dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center p-6">
        <div className="premium-card max-w-md w-full text-center py-12">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">⚠️</div>
          <h2 className="text-xl font-bold text-white mb-2">Ops! Algo deu errado</h2>
          <p className="text-zinc-500 mb-8">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  const displayData = filteredData;
  const stats = [
    { label: 'Total de Atendimentos', value: displayData.length, trend: dateRange.start || dateRange.end ? 'Filtrado' : 'Total', color: 'rose' },
    { label: 'Média Diária', value: displayData.length > 0 ? (displayData.length / 30).toFixed(1) : '0', trend: '30 dias', color: 'blue' },
  ];

  return (
    <Layout 
      clientName={clientInfo.name} 
      onLogout={handleLogout}
      dateRange={dateRange}
      onDateChange={handleDateChange}
      onClearDateFilter={clearDateFilter}
      hasDateFilter={!!(dateRange.start || dateRange.end)}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="premium-card flex flex-col gap-2">
            <span className="text-sm text-zinc-500 font-medium uppercase tracking-wider">{stat.label}</span>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-white leading-none">{stat.value}</span>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                stat.color === 'rose' ? 'bg-rose-500/10 text-rose-500' : 
                stat.color === 'blue' ? 'bg-blue-500/10 text-blue-500' : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 my-8">
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Quantidade Mensal dos Serviços</h3>
          <MonthlyServicesChart data={displayData} />
        </div>
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Qtd Total de Atendimentos Diários</h3>
          <DailyAttendanceChart data={displayData} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">Sugestões de Melhoria</h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {displayData.filter(row => row['INFORMAÇOES ADICIONAIS'])
                 .map((row, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#1a1a1e] border border-zinc-800">
                <p className="text-xs text-blue-400 font-bold mb-1">{row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora']}</p>
                <p className="text-sm text-zinc-300">{row['INFORMAÇOES ADICIONAIS']}</p>
              </div>
            ))}
            {displayData.filter(row => row['INFORMAÇOES ADICIONAIS']).length === 0 && (
              <p className="text-zinc-500 italic text-sm">Nenhuma sugestão registrada{dateRange.start || dateRange.end ? ' no período selecionado' : ''}.</p>
            )}
          </div>
        </div>

        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">Detalhamento de Atendimentos</h3>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto pr-2">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[#0f0f12] z-10">
                <tr className="text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
                  <th className="pb-4 font-semibold pr-4">Data</th>
                  <th className="pb-4 font-semibold pr-4">Profissional</th>
                  <th className="pb-4 font-semibold">Descrição</th>
                </tr>
              </thead>
              <tbody className="text-zinc-300 divide-y divide-zinc-800/50">
                {displayData.slice(0, 50).map((row, i) => (
                  <tr key={i}>
                    <td className="py-4 whitespace-nowrap pr-4">{row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'] || '-'}</td>
                    <td className="py-4 font-medium text-white pr-4">{row['NOME DO PROFISSIONAL ¹'] || '-'}</td>
                    <td className="py-4 max-w-[200px] truncate" title={row['DESCRIÇÃO DE ATENDIMENTOS'] || row['QUAIS ATENDIMENTOS FORAM REALIZADOS'] || row['SELECIONE O SERVIÇO']}>
                      {row['DESCRIÇÃO DE ATENDIMENTOS'] || row['QUAIS ATENDIMENTOS FORAM REALIZADOS'] || row['SELECIONE O SERVIÇO'] || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
