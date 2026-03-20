import React, { useState } from 'react';
import { X, Loader2, Key, RefreshCw } from 'lucide-react';

const AdminClientForm = ({ onClose, onSave }) => {
  const [form, setForm] = useState({
    company_name: '',
    email: '',
    password: '',
    google_sheet_id: '',
    access_key: '',
    workspace_filter: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateAccessKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let key = '';
    for (let i = 0; i < 24; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm(prev => ({ ...prev, access_key: key }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message || 'Erro ao criar cliente');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold text-white brand-font uppercase tracking-wider">Novo Cliente</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Nome da Empresa *</label>
            <input
              type="text"
              value={form.company_name}
              onChange={handleChange('company_name')}
              placeholder="Ex: Hospital São Lucas"
              required
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Email do Cliente *</label>
              <input
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                placeholder="cliente@email.com"
                required
                className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Senha *</label>
              <input
                type="text"
                value={form.password}
                onChange={handleChange('password')}
                placeholder="Senha de acesso"
                required
                className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">ID da Planilha Google Sheets *</label>
            <input
              type="text"
              value={form.google_sheet_id}
              onChange={handleChange('google_sheet_id')}
              placeholder="Ex: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms"
              required
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors font-mono"
            />
            <p className="text-[10px] text-zinc-600">O ID está na URL da planilha: docs.google.com/spreadsheets/d/<strong className="text-zinc-400">ID_AQUI</strong>/edit</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Chave de Acesso (URL) *</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.access_key}
                onChange={handleChange('access_key')}
                placeholder="Chave única para a URL"
                required
                className="flex-1 bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors font-mono"
              />
              <button
                type="button"
                onClick={generateAccessKey}
                className="px-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl transition-colors flex items-center gap-1"
                title="Gerar chave aleatória"
              >
                <RefreshCw size={14} />
                <Key size={14} />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Filtro de Local de Trabalho</label>
            <input
              type="text"
              value={form.workspace_filter}
              onChange={handleChange('workspace_filter')}
              placeholder="Ex: DUNKEL (opcional, filtra dados da planilha)"
              className="w-full bg-[var(--bg-main)] border border-[var(--border)] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
            />
            <p className="text-[10px] text-zinc-600">Se preenchido, filtra as linhas da planilha pela coluna "Local de Trabalho"</p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-[var(--border)] rounded-xl text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors font-medium text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : null}
              {loading ? 'Criando...' : 'Criar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminClientForm;
