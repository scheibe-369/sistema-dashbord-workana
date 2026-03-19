import { supabase } from '../lib/supabase'

/**
 * Service to handle Google Sheets data fetching via Supabase Edge Functions
 * (This follows the approved implementation plan for secure multi-tenancy)
 */
export const googleSheetsService = {
  /**
   * Fetches data for a specific client from Google Sheets
   * @param {string} clientId - The ID of the client to fetch data for
   * @returns {Promise<any[]>} - Raw data from the sheet
   */
  async fetchClientData(accessKey) {
    try {
      const { data, error } = await supabase.functions.invoke('fetch-sheets', {
        body: { accessKey }
      })

      if (error) throw error
      return data
    } catch (error) {
      console.error('Error fetching Google Sheets data:', error)
      throw error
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
