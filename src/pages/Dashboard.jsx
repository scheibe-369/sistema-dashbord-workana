import React from 'react';
import Layout from '../components/Layout';
import { MonthlyServicesChart, DailyAttendanceChart } from '../components/DashboardCharts';

const MOCK_STATS = [
  { label: 'Total de Atendimentos', value: '1.284', trend: '+12%', color: 'secondary' },
  { label: 'Média Diária', value: '42', trend: '+4%', color: 'primary' },
  { label: 'Satisfação', value: '98%', trend: '+0.5%', color: 'emerald' },
];

const Dashboard = ({ onLogout }) => {
  return (
    <Layout clientName="DUNKEL" onLogout={onLogout}>
      <div className="flex flex-col gap-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {MOCK_STATS.map((stat, i) => (
            <div key={i} className="premium-card flex flex-col gap-2">
              <span className="text-sm text-[var(--text-muted)] font-medium uppercase tracking-wider">{stat.label}</span>
              <div className="flex items-end justify-between">
                <span className="text-3xl font-bold text-white leading-none">{stat.value}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  stat.color === 'secondary' ? 'bg-secondary/10 text-secondary' : 
                  stat.color === 'primary' ? 'bg-primary/10 text-primary' : 'bg-emerald-500/10 text-emerald-500'
                }`}>
                  {stat.trend}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="premium-card h-[400px]">
            <h3 className="text-[var(--text-muted)] mb-6 font-medium uppercase tracking-wider text-xs">Quantidade Mensal dos Serviços</h3>
            <MonthlyServicesChart />
          </div>
          <div className="premium-card h-[400px]">
            <h3 className="text-[var(--text-muted)] mb-6 font-medium uppercase tracking-wider text-xs">Qtd Total de Atendimentos Diários</h3>
            <DailyAttendanceChart />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="premium-card">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Sugestões de Melhoria</h3>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border)]">
                  <p className="text-xs text-[var(--secondary)] font-bold mb-1">12 MAR 2026</p>
                  <p className="text-sm text-[var(--text-muted)]">Sugestão de melhoria no processo de triagem para otimizar tempo de espera.</p>
                </div>
              ))}
            </div>
          </div>

          <div className="premium-card">
            <h3 className="text-lg font-bold text-white mb-6 uppercase tracking-wider">Detalhamento de Atendimentos</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-[var(--text-muted)] uppercase tracking-wider border-b border-[var(--border)] text-[10px] font-bold">
                    <th className="pb-4 pr-6">Data</th>
                    <th className="pb-4 pr-10">Profissional</th>
                    <th className="pb-4">Descrição</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--text-muted)] divide-y divide-[var(--border)]/50">
                  {[1, 2, 3].map(i => (
                    <tr key={i} className="hover:bg-white/5 transition-colors group">
                      <td className="py-4 pr-6 whitespace-nowrap text-xs font-mono">12/03/2026</td>
                      <td className="py-4 pr-10 font-bold text-white text-xs whitespace-nowrap">Dr. Lucas Silva</td>
                      <td className="py-4 text-[11px] leading-relaxed opacity-70 group-hover:opacity-100 transition-opacity">
                        Procedimento ambulatorial realizado com acompanhamento de rotina.
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
