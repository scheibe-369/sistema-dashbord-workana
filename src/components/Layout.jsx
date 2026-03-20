import React from 'react';
import { Filter, XCircle, LogOut, Printer } from 'lucide-react';

const Layout = ({ children, clientName = "CLIENTE", onLogout, dateRange, onDateChange, onClearDateFilter, hasDateFilter }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-main)]">
      {/* Header */}
      <header className="no-print glass flex items-center justify-between px-8 z-10 border-b border-white/5 min-h-[72px]">

        <div className="flex items-center gap-4">
          <img
            src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png"
            alt="Equipe Avanço"
            className="w-10 h-10 object-contain"
          />
          <div>
            <h2 className="text-xl font-bold text-white uppercase tracking-[0.15em] brand-font">{clientName}</h2>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Relatório • Online</p>
            </div>
          </div>
        </div>

        {/* Date Filter + Logout */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2">
            <Filter size={14} className="text-[var(--secondary)]" />
            <input
              type="date"
              value={dateRange?.start || ''}
              onChange={(e) => onDateChange?.('start', e.target.value)}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-lg py-1.5 px-3 text-xs text-zinc-300 focus:outline-none focus:border-[var(--primary)] transition-colors [color-scheme:dark]"
              title="Data Inicial"
            />
            <span className="text-zinc-600 text-xs">até</span>
            <input
              type="date"
              value={dateRange?.end || ''}
              onChange={(e) => onDateChange?.('end', e.target.value)}
              className="bg-[var(--bg-card)] border border-[var(--border)] rounded-lg py-1.5 px-3 text-xs text-zinc-300 focus:outline-none focus:border-[var(--primary)] transition-colors [color-scheme:dark]"
              title="Data Final"
            />
            {hasDateFilter && (
              <button
                onClick={onClearDateFilter}
                className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors"
                title="Limpar filtro"
              >
                <XCircle size={16} />
              </button>
            )}
          </div>

          <button
            onClick={() => window.print()}
            className="no-print flex items-center gap-2 px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white rounded-lg transition-all text-xs font-bold uppercase tracking-widest shadow-lg shadow-blue-900/30"
            title="Baixar / Imprimir PDF"
          >
            <Printer size={16} />
            <span>Imprimir</span>
          </button>

          <button
            onClick={onLogout}
            className="no-print flex items-center gap-2 px-3 py-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-lg transition-all text-xs font-bold uppercase tracking-widest"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-8 pb-12 bg-[var(--bg-main)] relative" style={{ paddingTop: '24px' }}>
        {/* Subtle Background Watermark */}
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-[0.03] pointer-events-none overflow-hidden">
          <img
            src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png"
            alt="Background Watermark"
            className="w-[800px] h-auto object-contain grayscale"
          />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col gap-20">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Layout;
