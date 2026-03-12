import React from 'react';
import { Calendar, LayoutDashboard, Database, Settings, LogOut, Menu, X } from 'lucide-react';

const Layout = ({ children, clientName = "CLIENTE" }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="flex min-h-screen bg-[#0a0a0c]">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-[#0f0f12] border-right border-[#27272a] transition-all duration-300 flex flex-col`}
        style={{ borderRight: '1px solid #27272a' }}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3b82f6] to-[#ec4899] flex-shrink-0" />
          {isSidebarOpen && (
            <span className="font-bold text-lg tracking-tight text-white brand-font">AVANÇO</span>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active isOpen={isSidebarOpen} />
          <NavItem icon={<Database size={20} />} label="Fontes de Dados" isOpen={isSidebarOpen} />
          <NavItem icon={<Calendar size={20} />} label="Relatórios" isOpen={isSidebarOpen} />
        </nav>

        <div className="p-4 border-t border-[#27272a]">
          <NavItem icon={<Settings size={20} />} label="Configurações" isOpen={isSidebarOpen} />
          <NavItem icon={<LogOut size={20} />} label="Sair" isOpen={isSidebarOpen} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-[72px] glass flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-zinc-400 hover:text-white p-2"
            >
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-xl font-bold text-white uppercase tracking-wider">{clientName}</h2>
              <p className="text-xs text-zinc-500 font-medium">Equipe Avanço • Portal do Cliente</p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-full cursor-pointer hover:bg-zinc-800 transition-colors">
              <Calendar size={14} className="text-zinc-400" />
              <span className="text-sm text-zinc-300 font-medium">Últimos 30 dias</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white font-bold">
              {clientName.charAt(0)}
            </div>
          </div>
        </header>

        {/* Dash Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#0a0a0c]">
          <div className="max-w-7xl mx-auto space-y-8">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, isOpen = true }) => (
  <div className={`
    flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all
    ${active ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}
    ${!isOpen ? 'justify-center px-0' : ''}
  `}>
    <div className={`${active ? 'text-[#ec4899]' : ''}`}>{icon}</div>
    {isOpen && <span className="font-medium text-sm">{label}</span>}
  </div>
);

export default Layout;
