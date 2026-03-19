import React, { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { MonthlyServicesChart, DailyAttendanceChart } from '../components/DashboardCharts';
import { googleSheetsService } from '../services/googleSheets';

const Dashboard = ({ onLogout }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [clientInfo, setClientInfo] = useState({ name: 'Carregando...' });

  const searchParams = new URLSearchParams(window.location.search);
  const accessKey = searchParams.get('key');

  useEffect(() => {
    async function initDashboard() {
      if (!accessKey) {
        setError('Nenhuma chave de acesso fornecida. Use ?key=SUA_CHAVE na URL.');
        setLoading(false);
        return;
      }

      try {
        const result = await googleSheetsService.fetchClientData(accessKey);
        setData(result);
        
        if (result.length > 0) {
          const workspace = result[0]['Local de Trabalho'] || result[0]['Unidade'] || 'Dashboard';
          setClientInfo({ name: workspace.toUpperCase() });
        } else {
          setClientInfo({ name: 'Sem Dados' });
        }
      } catch (err) {
        setError('Erro ao carregar dados. Verifique sua chave de acesso.');
      } finally {
        setLoading(false);
      }
    }

    initDashboard();
  }, [accessKey]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0c] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#3b82f6] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-400 font-medium pulse">Carregando Dashboard...</p>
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

  const stats = [
    { label: 'Total de Atendimentos', value: data.length, trend: 'Atualizado', color: 'rose' },
    { label: 'Média Diária', value: (data.length / 30).toFixed(1), trend: '30 dias', color: 'blue' },
    { label: 'Satisfação', value: '100%', trend: '+0%', color: 'emerald' },
  ];

  return (
    <Layout clientName={clientInfo.name} onLogout={onLogout}>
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
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Acessos Mensais</h3>
          <MonthlyServicesChart data={data} />
        </div>
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Atendimentos Diários</h3>
          <DailyAttendanceChart data={data} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">Sugestões de Melhoria</h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            {data.filter(row => row['Informações Adicionais / Sugestões de Melhorias'])
                 .map((row, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#1a1a1e] border border-zinc-800">
                <p className="text-xs text-blue-400 font-bold mb-1">{row['Data do Plantão'] || row['Data']}</p>
                <p className="text-sm text-zinc-300">{row['Informações Adicionais / Sugestões de Melhorias']}</p>
              </div>
            ))}
            {data.filter(row => row['Informações Adicionais / Sugestões de Melhorias']).length === 0 && (
              <p className="text-zinc-500 italic text-sm">Nenhuma sugestão registrada.</p>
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
                {data.slice(0, 50).map((row, i) => (
                  <tr key={i}>
                    <td className="py-4 whitespace-nowrap pr-4">{row['Data do Plantão'] || row['Data'] || '-'}</td>
                    <td className="py-4 font-medium text-white pr-4">{row['Nome do Profissional'] || '-'}</td>
                    <td className="py-4 max-w-[200px] truncate" title={row['Descrição de Atendimentos']}>
                      {row['Descrição de Atendimentos'] || '-'}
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
