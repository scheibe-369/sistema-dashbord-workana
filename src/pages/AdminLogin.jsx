import React, { useState } from 'react';
import { Shield, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError('Credenciais inválidas.');
        return;
      }

      // Verify admin role using RPC (bypasses RLS)
      console.log('User ID:', data.user.id);
      const { data: role, error: roleError } = await supabase.rpc('get_my_role');

      console.log('Role check result:', { role, roleError });

      if (roleError || role !== 'admin') {
        await supabase.auth.signOut();
        const debugMsg = roleError 
          ? `Erro: ${roleError.message}`
          : `Role encontrada: "${role}" (esperado: "admin")`;
        setError(`Acesso negado. ${debugMsg}`);
        return;
      }

      navigate('/admin');
    } catch (err) {
      setError('Erro ao conectar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center shadow-lg shadow-purple-900/30">
            <Shield size={36} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight uppercase brand-font">Área Admin</h1>
          <p className="text-[var(--text-muted)] mt-2">Equipe Avanço • Painel de Gestão</p>
        </div>

        <form onSubmit={handleLogin} className="premium-card space-y-6">
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/20">
            <Shield size={14} className="text-[var(--primary)]" />
            <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Acesso Restrito a Administradores</span>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Email Admin</label>
            <input 
              type="email" 
              placeholder="admin@equipeavanco.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Senha</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] hover:opacity-90 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Shield size={20} />
            )}
            {loading ? 'VERIFICANDO...' : 'ACESSAR PAINEL'}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link to="/login" className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors uppercase tracking-widest">
            ← Voltar ao Login de Cliente
          </Link>
        </div>

        <p className="text-center text-xs text-[var(--text-muted)] mt-8 uppercase tracking-[0.2em]">
          &copy; 2026 Equipe Avanço • Em progresso pela vida
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
