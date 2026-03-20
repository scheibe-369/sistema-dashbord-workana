import React, { useState } from 'react';
import { LogIn, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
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
        if (authError.message.includes('Invalid login')) {
          setError('Email ou senha incorretos.');
        } else {
          setError(authError.message);
        }
        return;
      }

      // Check user role to redirect properly
      const { data: role } = await supabase.rpc('get_my_role');

      if (role === 'admin') {
        // Redirect admins to admin panel
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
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
          <img 
            src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png" 
            alt="Equipe Avanço" 
            className="w-24 h-24 mx-auto mb-4 object-contain"
          />
          <h1 className="text-3xl font-bold text-white tracking-tight uppercase brand-font">Equipe Avanço</h1>
          <p className="text-[var(--text-muted)] mt-2">Portal de Analytics • Acesso Restrito</p>
        </div>

        <form onSubmit={handleLogin} className="premium-card space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--text-muted)] uppercase tracking-wider">Email</label>
            <input 
              type="email" 
              placeholder="seu@email.com"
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
            className="w-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <LogIn size={20} />
            )}
            {loading ? 'ENTRANDO...' : 'ENTRAR NO SISTEMA'}
          </button>
        </form>

        <div className="text-center mt-6">
          <Link to="/admin/login" className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors uppercase tracking-widest">
            Acesso Administrativo →
          </Link>
        </div>

        <p className="text-center text-xs text-[var(--text-muted)] mt-8 uppercase tracking-[0.2em]">
          &copy; 2026 Equipe Avanço • Em progresso pela vida
        </p>
      </div>
    </div>
  );
};

export default Login;
