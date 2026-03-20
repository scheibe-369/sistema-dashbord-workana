import { supabase } from '../lib/supabase'

/**
 * Service for admin operations — client management
 */
export const adminService = {
  /**
   * Get current user's profile (includes role)
   */
  async getMyProfile() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) throw error
    return data
  },

  /**
   * List all clients (admin only — RLS enforced)
   */
  async listClients() {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  /**
   * Create a new client (calls Edge Function)
   */
  async createClient({ email, password, company_name, google_sheet_id, access_key, workspace_filter }) {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('Não autenticado')

    const response = await supabase.functions.invoke('create-client', {
      body: { email, password, company_name, google_sheet_id, access_key, workspace_filter }
    });

    if (response.error) {
      let errorMessage = 'Erro ao criar cliente na Edge Function';
      try {
        const rawMsg = response.error.message;
        if (rawMsg) {
          try {
            const parsed = JSON.parse(rawMsg);
            if (parsed?.error) errorMessage = parsed.error;
          } catch {
            errorMessage = rawMsg;
          }
        }
      } catch (e) {
        // ignore
      }
      throw new Error(errorMessage);
    }
    
    if (response.data?.error) throw new Error(response.data.error)
    return response.data
  },

  /**
   * Get a single client by ID
   */
  async getClientById(clientId) {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Update client details
   */
  async updateClient(clientId, updates) {
    const { data, error } = await supabase
      .from('clients')
      .update(updates)
      .eq('id', clientId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Delete a client (admin only)
   */
  async deleteClient(clientId) {
    const { error } = await supabase
      .from('clients')
      .delete()
      .eq('id', clientId)

    if (error) throw error
    return true
  }
}
