import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { MonthlyServicesChart, DailyAttendanceChart, isAttended } from '../components/DashboardCharts';
import { googleSheetsService } from '../services/googleSheets';
import { supabase } from '../lib/supabase';

const toInputDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getDefaultDateRange = () => {
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);
  return { start: toInputDate(thirtyDaysAgo), end: toInputDate(today) };
};

const getSuggestionText = (row) => {
  return String(
    row['INFORMAÇÕES ADICIONAIS E OU SUGENTÕES DE MELHORIAS:'] ||
    row['INFORMAÇÕES E OBSERVAÇÕES ADICIONAIS'] ||
    row['INFORMAÇOES ADICIONAIS  '] ||
    row['INFORMAÇOES ADICIONAIS'] ||
    ''
  ).trim();
};

const hasSuggestion = (row) => {
  const val = getSuggestionText(row).toUpperCase();
  return val && val !== 'NÃO' && val !== 'NAO' && val !== 'NÃO.' && val !== 'N' && val !== '-';
};

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [error, setError] = useState(null);
  const [clientInfo, setClientInfo] = useState({ name: 'Carregando...' });
  const [dateRange, setDateRange] = useState(getDefaultDateRange());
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
    const brMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (brMatch) {
      return new Date(parseInt(brMatch[3]), parseInt(brMatch[2]) - 1, parseInt(brMatch[1]));
    }
    return new Date(dateStr);
  };

  const initDashboard = async () => {
    try {
      let accessKey = searchParams.get('key');
      let resolvedName = null;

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
  const attendedRows = displayData.filter(isAttended);
  const totalAttendances = attendedRows.reduce((sum, row) => sum + (parseInt(row['QUANTOS ATENDIMENTOS?']) || 0), 0);
  const suggestionRows = displayData.filter(hasSuggestion);

  const isEventos = displayData.some(row => row['CAPACIDADE MÁXIMA PERMITIDA DE PUBLICO NO LOCAL:'] || row['QUANTIDADE TOTAL DE EXTINTORES NO LOCAL:']);
  const eventosRows = isEventos ? displayData.filter(row => row['CAPACIDADE MÁXIMA PERMITIDA DE PUBLICO NO LOCAL:'] || row['QUANTIDADE TOTAL DE EXTINTORES NO LOCAL:']) : [];

  const stats = [
    {
      label: 'Vistorias / Volume de Trabalho',
      value: displayData.length,
      trend: dateRange.start || dateRange.end ? `${dateRange.start} → ${dateRange.end}` : 'Todos',
      color: 'blue'
    },
    {
      label: 'Total de Atendimentos Médicos',
      value: totalAttendances,
      trend: dateRange.start || dateRange.end ? 'Filtrado' : 'Total',
      color: 'rose'
    },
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
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="premium-card flex flex-col gap-2">
            <span className="text-sm text-zinc-500 font-medium uppercase tracking-wider">{stat.label}</span>
            <div className="flex items-end justify-between">
              <span className="text-3xl font-bold text-white leading-none">{stat.value}</span>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                stat.color === 'rose' ? 'bg-rose-500/10 text-rose-500' :
                'bg-blue-500/10 text-blue-500'
              }`}>
                {stat.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Análise Mensal</h3>
          <MonthlyServicesChart data={displayData} />
        </div>
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Análise Diária</h3>
          <DailyAttendanceChart data={displayData} />
        </div>
      </div>

      {/* Condicionais */}
      {isEventos && (
        <div className="grid grid-cols-1 gap-8 mb-8">
          <div className="premium-card">
            <h3 className="text-lg font-bold text-white mb-6">
              Perguntas Preventivas de Eventos
              <span className="ml-2 text-xs font-normal text-zinc-500">({eventosRows.length} registros)</span>
            </h3>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-[#0f0f12] z-10">
                  <tr className="text-zinc-500 uppercase tracking-wider border-b border-zinc-800 text-xs">
                    <th className="pb-3 font-semibold pr-3">Data</th>
                    <th className="pb-3 font-semibold pr-3">Público Máx.</th>
                    <th className="pb-3 font-semibold pr-3">Extintores</th>
                    <th className="pb-3 font-semibold pr-3">Ocorrências (Ext/Saídas/Bot)</th>
                    <th className="pb-3 font-semibold">Observações</th>
                  </tr>
                </thead>
                <tbody className="text-zinc-300 divide-y divide-zinc-800/50">
                  {eventosRows.slice(0, 50).map((row, i) => {
                    const hasProblems = (row['HÁ ALGUM EXTINTOR INOPERANTE?'] === 'SIM' || row['HÁ SAIDAS DE EMERGENCIA OU BARRAS ANTI-PÂNICOS INOPERANTES OU OBSTRUIDAS?'] === 'SIM' || row['HÁ BOTOEIRAS DE EMERGENCIA INOPERANTES?'] === 'SIM');
                    
                    return (
                    <tr key={i}>
                      <td className="py-3 whitespace-nowrap pr-3 text-sm">{row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'] || '-'}</td>
                      <td className="py-3 text-sm">{row['CAPACIDADE MÁXIMA PERMITIDA DE PUBLICO NO LOCAL:'] || '-'}</td>
                      <td className="py-3 text-sm">{row['QUANTIDADE TOTAL DE EXTINTORES NO LOCAL:'] || '-'}</td>
                      <td className="py-3 text-sm">
                        {hasProblems ? (
                          <span className="text-rose-400 font-medium whitespace-nowrap">SIM (Verificar)</span>
                        ) : (
                          <span className="text-emerald-400 whitespace-nowrap">Nenhum</span>
                        )}
                      </td>
                      <td className="py-3 max-w-[200px] truncate text-sm" title={row['INFORMAÇÕES ADICIONAIS E OU SUGENTÕES DE MELHORIAS:']}>
                        {row['INFORMAÇÕES ADICIONAIS E OU SUGENTÕES DE MELHORIAS:'] || '-'}
                      </td>
                    </tr>
                    );
                  })}
                  {eventosRows.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-zinc-500 italic text-sm">Nenhum registro no período.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Suggestions Table */}
        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">
            Sugestões de Melhoria
            <span className="ml-2 text-xs font-normal text-zinc-500">({suggestionRows.length})</span>
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {suggestionRows.map((row, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#1a1a1e] border border-zinc-800">
                <div className="flex items-center gap-3 mb-2">
                  <p className="text-xs text-blue-400 font-bold">{row['DATA DE INICIO DE PLANTÃO'] || row['Carimbo de data/hora'] || '-'}</p>
                  {row['HORARIO DA VISTORIA'] && (
                    <p className="text-xs text-zinc-500">{row['HORARIO DA VISTORIA']}</p>
                  )}
                </div>
                <p className="text-sm text-zinc-300">{getSuggestionText(row)}</p>
              </div>
            ))}
            {suggestionRows.length === 0 && (
              <p className="text-zinc-500 italic text-sm">Nenhuma sugestão registrada{dateRange.start || dateRange.end ? ' no período selecionado' : ''}.</p>
            )}
          </div>
        </div>

        {/* Attendance Detail Table */}
        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">
            Detalhamento de Atendimentos
            <span className="ml-2 text-xs font-normal text-zinc-500">({attendedRows.length} registros)</span>
          </h3>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-[#0f0f12] z-10">
                <tr className="text-zinc-500 uppercase tracking-wider border-b border-zinc-800 text-xs">
                  <th className="pb-3 font-semibold pr-3">Data Final</th>
                  <th className="pb-3 font-semibold pr-3">Profissional</th>
                  <th className="pb-3 font-semibold pr-3 text-center">Qtd</th>
                  <th className="pb-3 font-semibold">Descrição</th>
                </tr>
              </thead>
              <tbody className="text-zinc-300 divide-y divide-zinc-800/50">
                {attendedRows.slice(0, 50).map((row, i) => (
                  <tr key={i}>
                    <td className="py-3 whitespace-nowrap pr-3 text-sm">{row['DATA DE FINAL DE PLANTÃO'] || row['DATA DE INICIO DE PLANTÃO'] || '-'}</td>
                    <td className="py-3 font-medium text-white pr-3 text-sm">{row['NOME DO PROFISSIONAL ¹'] || '-'}</td>
                    <td className="py-3 text-center pr-3">
                      <span className="bg-rose-500/10 text-rose-400 text-xs font-bold px-2 py-0.5 rounded-full">
                        {row['QUANTOS ATENDIMENTOS?'] || '-'}
                      </span>
                    </td>
                    <td className="py-3 max-w-[180px] truncate text-sm" title={row['DESCRIÇÃO DE ATENDIMENTOS'] || row['QUAIS ATENDIMENTOS FORAM REALIZADOS']}>
                      {row['DESCRIÇÃO DE ATENDIMENTOS'] || row['QUAIS ATENDIMENTOS FORAM REALIZADOS'] || '-'}
                    </td>
                  </tr>
                ))}
                {attendedRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-zinc-500 italic text-sm">
                      Nenhum atendimento registrado{dateRange.start || dateRange.end ? ' no período selecionado' : ''}.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
