import { supabase } from '../lib/supabase'

/**
 * Service to handle Google Sheets data fetching via Supabase Edge Functions
 * (This follows the approved implementation plan for secure multi-tenancy)
 */
export const googleSheetsService = {
  /**
   * Fetches data for a specific client from Google Sheets
   * @param {string} accessKey - The access key of the client
   * @returns {Promise<any[]>} - Raw data from the sheet
   */
  async fetchClientData(accessKey) {
    try {
      const response = await supabase.functions.invoke('fetch-sheets', {
        body: { accessKey }
      })

      if (response.error) {
        const status = response.error?.context?.status;
        let errorMessage = `Erro ao carregar dados da planilha (HTTP ${status ?? '?'})`;
        try {
          const bodyText = await response.error?.context?.text();
          if (bodyText) {
            try {
              const parsed = JSON.parse(bodyText);
              if (parsed?.error) errorMessage = `${parsed.error} (HTTP ${status})`;
            } catch {
              errorMessage = `${bodyText} (HTTP ${status})`;
            }
          }
        } catch (e) {
          // body already consumed or unavailable
        }
        throw new Error(errorMessage);
      }

      if (response.data?.error) throw new Error(response.data.error)
      return response.data || []
    } catch (error) {
      console.error('Error fetching Google Sheets data:', error)
      throw error
    }
  },

  /**
   * Fetches data for the currently logged-in user
   * Gets their access_key from the clients table, then fetches sheet data
   * @returns {Promise<{data: any[], clientInfo: object}>}
   */
  async fetchMyData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { data: clientData, error } = await supabase
      .from('clients')
      .select('access_key, company_name, workspace_filter')
      .eq('profile_id', user.id)
      .single()

    if (error || !clientData?.access_key) {
      throw new Error('Sua conta não possui um dashboard configurado.')
    }

    const sheetData = await this.fetchClientData(clientData.access_key)
    return {
      data: sheetData,
      clientInfo: {
        name: clientData.company_name,
        accessKey: clientData.access_key,
        workspaceFilter: clientData.workspace_filter
      }
    }
  },

  /**
   * Process raw data into dashboard-ready formats
   * @param {any[]} rawData 
   */
  processData(rawData) {
    // Basic mapping based on PRD requirements
    return rawData.map(row => ({
      description: row['Descrição de Atendimentos'],
      suggestions: row['Informações Adicionais / Sugestões de Melhorias'],
      professional: row['Nome do Profissional'],
      date: new Date(row['Data do Plantão']),
    }))
  }
}
