import React from 'react';
import { LogIn } from 'lucide-react';

const Login = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <img 
            src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png" 
            alt="Equipe Avanço" 
            className="w-24 h-24 mx-auto mb-4 object-contain"
          />
          <h1 className="text-3xl font-bold text-white tracking-tight uppercase brand-font">Equipe Avanço</h1>
          <p className="text-[var(--text-muted)] mt-2">Portal de Analytics • Acesso Restrito</p>
        </div>

        <div className="premium-card space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Usuário</label>
            <input 
              type="text" 
              placeholder="seu@email.com"
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Senha</label>
            <input 
              type="password" 
              placeholder="••••••••"
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <button 
            onClick={onLogin}
            className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
          >
            <LogIn size={20} />
            ENTRAR NO SISTEMA
          </button>
        </div>

        <p className="text-center text-xs text-[var(--text-muted)] mt-8 uppercase tracking-[0.2em]">
          &copy; 2026 Equipe Avanço • Em progresso pela vida
        </p>
      </div>
    </div>
  );
};

export default Login;
