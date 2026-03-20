import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LogOut, Plus, Users, Copy, ExternalLink, Eye, 
  Loader2, CheckCircle, Building2, Calendar as CalendarIcon,
  Search, Trash2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { adminService } from '../services/adminService';
import AdminClientForm from '../components/AdminClientForm';

const AdminDashboard = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadClients();
    loadAdminInfo();
  }, []);

  const loadAdminInfo = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setAdminEmail(user.email);
  };

  const loadClients = async () => {
    try {
      setLoading(true);
      const data = await adminService.listClients();
      setClients(data || []);
    } catch (err) {
      console.error('Erro ao carregar clientes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClient = async (formData) => {
    await adminService.createClient(formData);
    await loadClients();
  };

  const handleDeleteClient = async (id, name) => {
    if (window.confirm(`Tem certeza que deseja excluir o cliente "${name}"?\nEsta ação não pode ser desfeita e todas as informações serão perdidas.`)) {
      try {
        setLoading(true);
        await adminService.deleteClient(id);
        await loadClients();
      } catch (err) {
        alert('Erro ao excluir cliente: ' + (err.message || 'Erro desconhecido'));
        setLoading(false);
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  const copyLink = (accessKey) => {
    const link = `${window.location.origin}/dashboard?key=${accessKey}`;
    navigator.clipboard.writeText(link);
    setCopiedKey(accessKey);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const viewClientDashboard = (accessKey) => {
    window.open(`/dashboard?key=${accessKey}`, '_blank');
  };

  const filteredClients = clients.filter(c =>
    (c.company_name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--bg-main)]">
      {/* Header */}
      <header className="glass border-b border-white/5 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src="/WhatsApp_Image_2026-03-11_at_18.39.57-removebg-preview.png" 
              alt="Equipe Avanço" 
              className="w-10 h-10 object-contain"
            />
            <div>
              <h1 className="text-lg font-bold text-white brand-font uppercase tracking-wider">Painel Administrativo</h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Equipe Avanço • Gestão de Clientes</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:block text-right">
              <p className="text-xs font-bold text-white">{adminEmail}</p>
              <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-tighter">Administrador</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors text-sm"
            >
              <LogOut size={16} />
              <span className="hidden md:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="premium-card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Users size={22} className="text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{clients.length}</p>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Clientes Ativos</p>
              </div>
            </div>
          </div>
          <div className="premium-card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle size={22} className="text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{clients.filter(c => c.status === 'active').length}</p>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Status Ativo</p>
              </div>
            </div>
          </div>
          <div className="premium-card">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Building2 size={22} className="text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{clients.filter(c => c.google_sheet_id).length}</p>
                <p className="text-xs text-zinc-500 font-medium uppercase tracking-wider">Planilhas Vinculadas</p>
              </div>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none md:w-80">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar por empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-xl py-3 pl-11 pr-4 text-white text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white font-bold rounded-xl hover:opacity-90 transition-all transform active:scale-[0.98] text-sm uppercase tracking-wider"
          >
            <Plus size={18} />
            Adicionar Cliente
          </button>
        </div>

        {/* Client List */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-[var(--primary)]" />
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="text-center py-20">
            <Users size={48} className="mx-auto mb-4 text-zinc-700" />
            <h3 className="text-lg font-bold text-zinc-500 mb-2">
              {searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum cliente cadastrado'}
            </h3>
            <p className="text-sm text-zinc-600 mb-6">
              {searchTerm ? 'Tente buscar por outro nome.' : 'Clique em "Adicionar Cliente" para começar.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredClients.map((client) => (
              <div key={client.id} className="premium-card !p-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center text-white font-bold text-lg shadow-lg flex-shrink-0">
                      {(client.company_name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white truncate">{client.company_name}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          client.status === 'active' 
                            ? 'bg-emerald-500/10 text-emerald-500' 
                            : 'bg-zinc-700/50 text-zinc-500'
                        }`}>
                          {client.status === 'active' ? 'Ativo' : client.status}
                        </span>
                        {client.created_at && (
                          <span className="text-[10px] text-zinc-600 flex items-center gap-1">
                            <CalendarIcon size={10} />
                            {new Date(client.created_at).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {client.access_key && (
                      <>
                        <button
                          onClick={() => copyLink(client.access_key)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs text-zinc-400 hover:text-white bg-zinc-800/50 hover:bg-zinc-800 rounded-lg transition-colors"
                          title="Copiar link de acesso"
                        >
                          {copiedKey === client.access_key ? (
                            <>
                              <CheckCircle size={14} className="text-emerald-500" />
                              <span className="text-emerald-500">Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy size={14} />
                              <span className="hidden md:inline">Copiar Link</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => viewClientDashboard(client.access_key)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs text-zinc-400 hover:text-white bg-zinc-800/50 hover:bg-zinc-800 rounded-lg transition-colors"
                          title="Ver dashboard do cliente"
                        >
                          <Eye size={14} />
                          <span className="hidden md:inline">Dashboard</span>
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => handleDeleteClient(client.id, client.company_name)}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs text-rose-500/70 hover:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors ml-2"
                      title="Excluir cliente"
                    >
                      <Trash2 size={14} />
                      <span className="hidden md:inline">Excluir</span>
                    </button>
                  </div>
                </div>

                {/* Access Key Preview */}
                {client.access_key && (
                  <div className="mt-3 pt-3 border-t border-zinc-800/50 flex items-center gap-2">
                    <span className="text-[10px] text-zinc-600 uppercase tracking-wider font-medium">Link:</span>
                    <code className="text-[11px] text-zinc-500 font-mono truncate">
                      {window.location.origin}/dashboard?key={client.access_key}
                    </code>
                    <ExternalLink size={10} className="text-zinc-600 flex-shrink-0" />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Client Modal */}
      {showForm && (
        <AdminClientForm 
          onClose={() => setShowForm(false)} 
          onSave={handleCreateClient} 
        />
      )}
    </div>
  );
};

export default AdminDashboard;
