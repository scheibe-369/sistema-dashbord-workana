import React from 'react';
import Layout from './components/Layout';
import { MonthlyServicesChart, DailyAttendanceChart } from './components/DashboardCharts';

const MOCK_STATS = [
  { label: 'Total de Atendimentos', value: '1.284', trend: '+12%', color: 'rose' },
  { label: 'Média Diária', value: '42', trend: '+4%', color: 'blue' },
  { label: 'Satisfação', value: '98%', trend: '+0.5%', color: 'emerald' },
];

function App() {
  return (
    <Layout clientName="DUNKEL">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {MOCK_STATS.map((stat, i) => (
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Quantidade Mensal dos Serviços</h3>
          <MonthlyServicesChart />
        </div>
        <div className="premium-card h-[400px]">
          <h3 className="text-zinc-500 mb-6 font-medium uppercase tracking-wider text-xs">Qtd Total de Atendimentos Diários</h3>
          <DailyAttendanceChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">Sugestões de Melhoria</h3>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="p-4 rounded-xl bg-[#1a1a1e] border border-zinc-800">
                <p className="text-xs text-blue-400 font-bold mb-1">12 MAR 2026</p>
                <p className="text-sm text-zinc-300">Sugestão de melhoria no processo de triagem para otimizar tempo de espera.</p>
              </div>
            ))}
          </div>
        </div>

        <div className="premium-card">
          <h3 className="text-lg font-bold text-white mb-6">Detalhamento de Atendimentos</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-zinc-500 uppercase tracking-wider border-b border-zinc-800">
                  <th className="pb-4 font-semibold">Data</th>
                  <th className="pb-4 font-semibold">Profissional</th>
                  <th className="pb-4 font-semibold">Descrição</th>
                </tr>
              </thead>
              <tbody className="text-zinc-300 divide-y divide-zinc-800/50">
                {[1, 2, 3].map(i => (
                  <tr key={i}>
                    <td className="py-4">12/03/2026</td>
                    <td className="py-4 font-medium text-white">Dr. Lucas Silva</td>
                    <td className="py-4">Atendimento de rotina e acompanhamento pós-operatório.</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default App;
