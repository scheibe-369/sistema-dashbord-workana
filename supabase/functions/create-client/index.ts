import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { email, password, company_name, google_sheet_id, access_key, workspace_filter } = await req.json()

    // Validate required fields
    if (!email || !password || !company_name || !google_sheet_id || !access_key) {
      throw new Error('Campos obrigatórios: email, password, company_name, google_sheet_id, access_key')
    }

    // Initialize Supabase admin client (service role - can create users)
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verify the caller is an admin
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Não autorizado: token ausente')
    }

    const token = authHeader.replace('Bearer ', '')
    const { data: { user: callerUser }, error: authError } = await supabaseAdmin.auth.getUser(token)
    
    if (authError || !callerUser) {
      throw new Error('Não autorizado: token inválido')
    }

    // Check if caller is admin
    const { data: callerProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', callerUser.id)
      .single()

    if (profileError || callerProfile?.role !== 'admin') {
      throw new Error('Acesso negado: apenas administradores podem criar clientes')
    }

    console.log('Admin verificado:', callerUser.email)

    // 1. Create the auth user
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
    })

    if (createError) {
      console.error('Erro ao criar usuário:', createError.message)
      throw new Error(`Erro ao criar usuário: ${createError.message}`)
    }

    console.log('Usuário criado:', newUser.user.id)

    // 2. Wait a moment for the trigger to create the profile
    // The on_auth_user_created trigger should have fired
    // Now create the client record
    const { data: clientData, error: clientError } = await supabaseAdmin
      .from('clients')
      .insert({
        profile_id: newUser.user.id,
        company_name,
        google_sheet_id,
        access_key,
        workspace_filter: workspace_filter || null,
        status: 'active',
      })
      .select()
      .single()

    if (clientError) {
      console.error('Erro ao criar cliente:', clientError.message)
      // Try to clean up the created user if client creation fails
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id)
      throw new Error(`Erro ao criar registro do cliente: ${clientError.message}`)
    }

    console.log('Cliente criado com sucesso:', clientData.id)

    return new Response(JSON.stringify({
      success: true,
      client: clientData,
      user: { id: newUser.user.id, email: newUser.user.email }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Erro:', error.message)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
