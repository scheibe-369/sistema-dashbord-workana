# Guia de Colaboração - Dashboard Equipe Avanço

Este repositório contém o frontend (React + Vite) e o backend serverless (Supabase Edge Functions) do projeto.

## 🛠️ Tecnologias
- **Frontend**: React, Tailwind CSS, ApexCharts.
- **Backend**: Supabase (Database, Auth, Edge Functions).
- **Integração**: Google Sheets API via Service Account.

## 🚀 Como começar (Para o Parceiro)

### 1. Requisitos
- Node.js instalado.
- Supabase CLI instalado globalmente: `npm install -g supabase`.

### 2. Configuração do Ambiente
1. Clone o repositório.
2. Instale as dependências: `npm install`.
3. Crie um arquivo `.env` baseado no `.env.example` (ou peça as chaves atuais ao Lucas).

### 3. Conexão com o Supabase
Para gerenciar as funções e o banco:
```bash
# Se o login automático falhar:
# 1. Vá em https://supabase.com/dashboard/account/tokens
# 2. Gere um token e copie-o
# 3. Rode:
export SUPABASE_ACCESS_TOKEN=seu_token_aqui
npx supabase link --project-ref zfkqqcfimwziuvmrylft
```

### 4. Edge Functions
O código da função de busca de dados está em `supabase/functions/fetch-sheets`.
Para subir mudanças:
```bash
npx supabase functions deploy fetch-sheets --no-verify-jwt
```

### 5. Secrets (Importante!)
As credenciais do Google **não estão no Git**. Elas precisam ser configuradas no painel do Supabase:
1. Vá em **Project Settings** > **Edge Functions**.
2. Clique em **Add new secret**.
3. Adicione `GOOGLE_SERVICE_ACCOUNT_EMAIL` e `GOOGLE_PRIVATE_KEY`.
*(Isso é mais garantido do que via CLI em alguns terminais).*

---
Qualquer dúvida, verifique o `implementation_plan.md` na pasta de artifacts ou no repositório.
**Equipe Avanço - Em progresso pela vida.**
