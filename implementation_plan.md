# Implementation Plan - Google Sheets & Supabase Integration

Este plano descreve a arquitetura técnica para conectar as planilhas do Google Sheets ao Dashboard, utilizando o Supabase como backend para gestão de usuários e segurança.

## User Review Required

> [!IMPORTANT]
> A conexão com o Google Sheets requer a criação de uma **Service Account** no Google Cloud Console. O usuário precisará compartilhar a planilha com o e-mail dessa conta.

> [!WARNING]
> O Supabase será utilizado para armazenar as credenciais (usuário/senha) e o mapeamento de qual cliente acessa qual planilha.

## Proposed Changes

### [Backend / Database]
Configuração do Supabase para gerenciar a multi-tenancy e a ponte com o Google Sheets.

#### [NEW] `schema.sql`
Definição das tabelas no Supabase:
- `profiles`: Armazena dados dos usuários (admin ou cliente).
- `clients`: Armazena o `spreadsheet_id` do Google Sheets e metadados do cliente.
- `access_logs`: Para auditoria de acessos aos dashboards.

#### [NEW] [supabase/functions/fetch-sheets/index.ts](file:///c:/Users/Helinho%20Filh%C3%A3o/Downloads/Dashboard%20-%20workana%20-%20Lucas/supabase/functions/fetch-sheets/index.ts)
Função Serverless (Deno) para:
1. Validar a sessão do usuário via JWT (opcional, dependendo da necessidade).
2. Autenticar no Google via **Service Account** usando JWT assinado (RS256).
3. Consultar a API do Google Sheets de forma segura.
4. Retornar dados em JSON para os gráficos (ApexCharts).

#### [PROCESS] Fluxo de Colaboração
Para o parceiro entrar no projeto:
1. O repositório conterá a pasta `supabase/` com os códigos das funções.
2. O parceiro precisará instalar o **Supabase CLI** (`npm install -g supabase`).
3. Ele precisará rodar `npx supabase login` e `npx supabase link` para o mesmo projeto.
4. As **Secrets** (GOOGLE_PRIVATE_KEY, etc) ficam apenas no Supabase, nunca no Git.

### [Frontend]
Implementação da camada de dados no Dashboard.

#### [MODIFY] `src/services/api.js`
Criação de métodos para:
- `login(email, password)` via Supabase Auth.
- `getDashboardData()` chamando a Edge Function.

---

## Verification Plan

### Automated Tests
- Testar a Edge Function isoladamente usando `supabase functions serve`.
- Validar se um usuário do Cliente A consegue/não consegue acessar dados do Cliente B via RLS.

### Manual Verification
1. Criar um cliente de teste no banco de dados.
2. Tentar logar com as credenciais geradas.
3. Verificar se os dados exibidos no dashboard batem exatamente com uma planilha de teste no Google Sheets.
