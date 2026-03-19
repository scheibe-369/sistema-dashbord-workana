import React from 'react';
import { Calendar, LayoutDashboard, Database, Settings, LogOut, Menu, X } from 'lucide-react';

const Layout = ({ children, clientName = "CLIENTE", onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="flex min-h-screen bg-[var(--bg-main)]">
      {/* Sidebar */}
      <aside 
        className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-[var(--bg-sidebar)] border-r border-[var(--border)] transition-all duration-300 flex flex-col`}
      >
        <div className="p-6 flex items-center gap-3">
          <img 
            src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png" 
            alt="Equipe Avanço" 
            className="w-10 h-10 object-contain"
          />
          {isSidebarOpen && (
            <span className="font-bold text-lg tracking-tight text-white brand-font uppercase">Avanço</span>
          )}
        </div>

        <nav className="flex-1 px-4 py-8 space-y-4">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active isOpen={isSidebarOpen} />
          <NavItem icon={<Database size={20} />} label="Fontes de Dados" isOpen={isSidebarOpen} onClick={() => alert('Em desenvolvimento')} />
          <NavItem icon={<Calendar size={20} />} label="Relatórios" isOpen={isSidebarOpen} onClick={() => alert('Em desenvolvimento')} />
        </nav>

        <div className="p-4 border-t border-zinc-800/50">
          <div className="mb-4">
            <NavItem icon={<Settings size={20} />} label="Configurações" isOpen={isSidebarOpen} onClick={() => alert('Configurações em breve')} />
            <NavItem icon={<LogOut size={20} />} label="Sair" isOpen={isSidebarOpen} onClick={onLogout} />
          </div>
          
          {isSidebarOpen && (
            <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 group transition-all hover:bg-white/10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--secondary)] to-red-600 flex items-center justify-center text-white font-bold shadow-lg shadow-red-900/20">
                {clientName.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{clientName}</p>
                <p className="text-xs text-zinc-500 font-medium truncate">Administrador</p>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-[72px] glass flex items-center justify-between px-8 z-10 border-b border-white/5">

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-zinc-400 hover:text-white p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <Menu size={24} />
            </button>
            <div>
              <h2 className="text-xl font-bold text-white uppercase tracking-[0.15em] brand-font">{clientName}</h2>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Portal do Cliente • Online</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div 
              onClick={() => alert('Filtro de datas em desenvolvimento')}
              className="hidden md:flex items-center gap-2 px-6 py-2 glass-pill rounded-full cursor-pointer transition-all active:scale-95"
            >
              <Calendar size={14} className="text-[var(--secondary)]" />
              <span className="text-xs text-zinc-300 font-bold uppercase tracking-wider">Últimos 30 dias</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden lg:block text-right">
                <p className="text-xs font-bold text-white">{clientName}</p>
                <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-tighter">Último acesso: Hoje</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white font-bold cursor-pointer hover:border-zinc-700 transition-all select-none">
                {clientName.charAt(0)}
              </div>
            </div>
          </div>
        </header>

        {/* Dash Content */}
        <div 
          className="flex-1 overflow-y-auto pl-10 pr-8 pb-12 bg-[var(--bg-main)] relative"
          style={{ paddingTop: '24px' }}
        >
          {/* Subtle Background Watermark */}
          <div className="absolute inset-0 z-0 flex items-center justify-center opacity-[0.03] pointer-events-none overflow-hidden">
            <img 
              src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png" 
              alt="Background Watermark" 
              className="w-[800px] h-auto object-contain grayscale"
            />
          </div>

          <div className="max-w-7xl mx-auto bg-transparent relative z-10">
            <div className="flex flex-col gap-20">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, isOpen = true, onClick }) => (
  <div 
    onClick={onClick}
    className={`
      relative flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all group
      ${active ? 'bg-white/5 text-white shadow-sm ring-1 ring-white/10' : 'text-zinc-500 hover:text-white hover:bg-white/5'}
      ${!isOpen ? 'justify-center px-0 mx-2' : 'mx-0'}
    `}
  >
    {active && <div className="nav-indicator" />}
    <div className={`
      transition-all duration-300
      ${active ? 'text-[var(--secondary)] icon-glow scale-110' : 'group-hover:text-white group-hover:scale-110'}
    `}>
      {icon}
    </div>
    {isOpen && <span className={`font-bold text-xs uppercase tracking-widest transition-opacity duration-300 ${active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}`}>{label}</span>}
    
    {!isOpen && (
      <div className="absolute left-full ml-4 px-3 py-1 bg-zinc-900 text-white text-[10px] font-bold rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 border border-zinc-800">
        {label}
      </div>
    )}
  </div>
);

export default Layout;
