import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import * as djwt from "https://deno.land/x/djwt@v2.8/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { accessKey, range } = await req.json()
    console.log('--- Operação Iniciada ---')
    console.log('Chave recebida:', accessKey)

    if (!accessKey) {
      throw new Error('accessKey é necessário')
    }

    // 1. Inicializar cliente Supabase interno
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 2. Buscar o cliente pelo accessKey
    console.log('Buscando cliente no banco...')
    const { data: clientData, error: dbError } = await supabaseAdmin
      .from('clients')
      .select('id, google_sheet_id, workspace_filter')
      .eq('access_key', accessKey.trim())
      .single()

    if (dbError) {
      console.error('Erro no Banco de Dados:', dbError.message)
      throw new Error(`Erro ao validar chave: ${dbError.message}`)
    }

    if (!clientData?.google_sheet_id) {
       console.error('Cliente não encontrado para a chave:', accessKey)
      throw new Error('Chave de acesso inválida ou cliente não configurado')
    }

    const { google_sheet_id: spreadsheetId, workspace_filter: filterValue } = clientData
    console.log('Cliente encontrado:', clientData.id)
    console.log('Planilha ID:', spreadsheetId)
    console.log('Filtro (Local):', filterValue)

    // 3. Autenticação Google
    const rawClientEmail = Deno.env.get('GOOGLE_SERVICE_ACCOUNT_EMAIL')
    const rawPrivateKey = Deno.env.get('GOOGLE_PRIVATE_KEY')

    if (!rawClientEmail || !rawPrivateKey) {
      console.error('Configuração ausente: GOOGLE_SERVICE_ACCOUNT_EMAIL ou GOOGLE_PRIVATE_KEY')
      throw new Error('Credenciais do Google não configuradas no servidor')
    }

    const clientEmail = rawClientEmail.trim()
    const privateKey = rawPrivateKey.trim()

    console.log(`Autenticando no Google com o email: '${clientEmail}' ...`)
    const jwt = await createSignedJWT(clientEmail, privateKey)
    const accessToken = await fetchAccessToken(jwt)
    console.log('Token Google obtido com sucesso')

    // 4. Buscar dados no Google Sheets
    const finalRange = range || 'A1:BZ5000'
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${finalRange}`
    
    console.log('Buscando dados no Google Sheets...')
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    })

    if (!response.ok) {
      const errorBody = await response.text()
      console.error('Erro da API do Google:', response.status, errorBody)
      throw new Error(`Erro na API do Google Sheets: ${response.statusText} (${response.status})`)
    }

    const sheetData = await response.json()
    console.log('Dados recebidos. Total de linhas:', sheetData.values?.length || 0)
    
    if (!sheetData.values || sheetData.values.length === 0) {
      console.log('Nenhum dado encontrado na planilha')
      return new Response(JSON.stringify([]), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 5. Processar e Filtrar os Dados
    // Normalize headers: trim whitespace and take only the first line (handles multiline headers from Google Forms)
    const headers = sheetData.values[0].map((h: string) =>
      String(h).split('\n')[0].trim()
    )
    const rows = sheetData.values.slice(1)

    // Encontrar índices de TODAS as colunas que representam 'Local'
    const filterColumnIndices = headers.reduce((acc: number[], h: string, idx: number) => {
      const lowerH = h.toLowerCase()
      if (lowerH.includes('local') || lowerH.includes('workspace') || lowerH.includes('unidade') || lowerH.includes('evento')) {
        acc.push(idx)
      }
      return acc
    }, [])

    console.log('Índices das colunas de filtro:', filterColumnIndices)

    let filteredRows = rows
    if (filterColumnIndices.length > 0 && filterValue) {
      filteredRows = rows.filter((row: any[]) =>
        filterColumnIndices.some(idx => String(row[idx] || '').trim().toUpperCase() === String(filterValue).trim().toUpperCase())
      )
    }

    console.log('Linhas após filtragem:', filteredRows.length)

    // Converter para array de objetos
    const result = filteredRows.map((row: any[]) => {
      const obj: any = {}
      headers.forEach((header: string, index: number) => {
        obj[header] = row[index]
      })
      return obj
    })

    // Registrar log de acesso (Fire-and-forget)
    supabaseAdmin.from('access_logs').insert({
      client_id: clientData.id,
      action: 'fetch_data'
    }).then()

    console.log('Operação finalizada com sucesso')
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Erro crítico na Função:', error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})

async function createSignedJWT(email: string, pk: string) {
  const pemHeader = "-----BEGIN PRIVATE KEY-----";
  const pemFooter = "-----END PRIVATE KEY-----";
  const pemContents = pk.replace(pemHeader, "").replace(pemFooter, "").replace(/\\n/g, "").replace(/\s/g, "");
  const binaryDerString = atob(pemContents);
  const binaryDer = new Uint8Array(binaryDerString.length);
  for (let i = 0; i < binaryDerString.length; i++) {
    binaryDer[i] = binaryDerString.charCodeAt(i);
  }

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryDer,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: email,
    scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  };

  return await djwt.create({ alg: "RS256", typ: "JWT" }, payload, cryptoKey);
}

async function fetchAccessToken(jwt: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(`Google Auth Error: ${data.error_description || data.error}`);
  return data.access_token;
}
