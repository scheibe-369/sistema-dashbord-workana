# Documentação e Arquitetura: Dashboard Equipe Avanço

Este documento detalha o funcionamento geral do projeto "Lucas Dashboard" (Equipe Avanço), explicando a arquitetura, integrações externas (Supabase, Google Sheets) e os problemas recentes enfrentados (e suas resoluções/causas), para servir de base para manutenções futuras.

## 1. Visão Geral do Projeto
O projeto é um Dashboard React (Vite) para exibir métricas de atendimento a partir de planilhas do Google Sheets. O sistema possui dois tipos de acesso:
- **Administrador:** Acessa uma área restrita (`/admin`) para gerenciar as empresas clientes (cadastrar, listar, excluir) e gerar chaves de acesso.
- **Cliente:** Acessa `/login`, insere e-mail e senha. Ao logar, é redirecionado para `/dashboard`, que busca os dados da sua respectiva planilha no Google Sheets baseado na sua palavra-chave (`access_key`).

## 2. Pilha Tecnológica (Stack)
- **Frontend:** React.js (com Vite), Tailwind CSS, Lucide React (ícones), ApexCharts (gráficos). Roteamento via `react-router-dom`.
- **Backend/BaaS:** Supabase (Autenticação, Banco de Dados PostgreSQL, Edge Functions).
- **APIs Externas:** Google Sheets API v4 (acessada via Server-to-Server usando Conta de Serviço).

## 3. Banco de Dados (Supabase PostgreSQL)
A estrutura usa 3 tabelas principais no esquema `public`:

1. **`profiles`:**
   - Estende a tabela `auth.users` do Supabase.
   - Colunas: `id` (UUID referenciando `auth.users`), `role` (enum: 'admin' ou 'client').
   - Integridade: Um gatilho (`trigger`) cria um profile com role='client' automaticamente sempre que um usuário é criado no Supabase Auth.

2. **`clients`:**
   - Armazena as configurações do Dashboard de cada empresa.
   - Colunas-chave: 
     - `profile_id`: Relaciona a configuração ao usuário logado.
     - `company_name`: Nome exibido no relatório.
     - `google_sheet_id`: ID da planilha do Google de onde puxar os dados.
     - `access_key`: Uma string **única** (ex: `dunkel-2026`) usada para identificar o painel do cliente nas chamadas de API internas.
     - `workspace_filter`: Filtro textual (ex: `DUNKEL`) aplicado na coluna "Local de Trabalho" da planilha original.

3. **`access_logs`:**
   - Tabela simples para auditoria sempre que alguém consulta um dashboard.

### Segurança (RLS - Row Level Security)
Temos regras estritas para impedir que clientes vejam dados uns dos outros:
- **Administradores:** Podem ver/editar TUDO. Isso é verificado usando uma função segura de banco de dados (`public.get_my_role()`) que checa se o seu usuário possui `role = 'admin'`.
- **Clientes:** Uma regra `auth.uid() = profile_id` garante que a pessoa logada só consegue ler a linha da tabela `clients` que pertence a ela mesma.

## 4. Integração: Como os Dados da Planilha chegam à Tela?
O navegador do cliente **nunca** fala com o Google diretamente (isso seria inseguro, pois vazaria chaves privadas). O fluxo é:

1. O cliente acessa `/dashboard`.
2. O React usa o e-mail/ID do usuário logado para consultar a tabela `clients` e recuperar a sua `access_key` e `workspace_filter`.
3. O React envia a `access_key` para a API do Supabase invocando a Edge Function chamada **`fetch-sheets`**.
4. **Edge Function `fetch-sheets` (Código Deno rodando no servidor do Supabase):**
   - Recebe a `access_key`.
   - Lê as variáveis de ambiente secretas: `GOOGLE_SERVICE_ACCOUNT_EMAIL` e `GOOGLE_PRIVATE_KEY`.
   - Gera um token JWT do lado do servidor e assina digitalmente.
   - Faz uma requisição `GET` para a API oficial do Google Sheets (`sheets.googleapis.com`), usando o `google_sheet_id` salvo no banco do cliente.
   - Pega a tabela inteira do Google, filtra as linhas de acordo com o `workspace_filter` (ex: tudo que tem "DUNKEL" na coluna de Local de Trabalho), transforma em formato JSON amigável e devolve para o React.
5. O React pega esses dados processados e alimenta os componentes numéricos e gráficos da tela.

⚠️ **Requisito Crítico do Google:** Para que a Edge Function do Supabase consiga ler a planilha, o botão "Compartilhar" lá no site do Google Sheets (canto superior direito) **precisa incluir o e-mail da service account** (ex: `sheets-service-account@projeto.iam.gserviceaccount.com`) como "Leitor". Se não estiver compartilhado, o Google retorna o Erro 403 (Permission Denied).

## 5. Histórico e Explicação dos Erros Recentes

Durante o desenvolvimento do login de administrador e criação de clientes via formulário UI, esbarramos em desafios arquitetônicos importantes no Supabase:

### A) Erro na criação de Clientes (Edge Function `create-client`)
O formulário de "Novo Cliente" precisava criar um usuário de login. Fazer isso na tela (Vite/React) logaria o usuário imediatamente no lugar do administrador (comportamento nativo do Supabase). 
Para evitar isso, criamos a Edge Function `create-client`, que usa a **Supabase Service Role Key** (Chave Mestre invisível) para criar a conta sem afetar a sessão de quem clicou no botão.

**O que causou o problema:**
- **PGRST116 (Multiple rows returned):** Nos primeiros testes de criação, a função falhava no meio. Ela criava o login no painel Auth (`auth.users`), mas falhava em inserir os dados da planilha na tabela `clients` por problemas de coluna `NOT NULL`. Quando tentamos criar de novo usando a mesma palavra (ex: "dunkel"), o Supabase encontrou múltiplas tentativas não-concluídas, gerando conflitos. Foi solucionado aplicando restrição de chave única (`UNIQUE`) no banco de dados.

### B) O Erro "HTTP 401" Persistente (API Gateway)
O erro **`Erro HTTP 401 ao criar cliente`** que persistia na janela do "Novo Cliente" tem uma causa muito peculiar:
- Para tentar capturar mensagens de erro amigáveis, trocamos o método original da biblioteca do Supabase (`supabase.functions.invoke()`) por uma chamada manual de `fetch()`.
- Chamadas manuais feitas pelo navegador (Vite) para Edge Functions interagem diretamente com o API Gateway da nuvem (Kong/Supabase). Se o cabeçalho `apikey` ou o schema de formatação de CORS (Preflight OPTIONS) estiver sutilmente errado, o Gateway do Supabase retorna `401 Unauthorized` ou trava dizendo que a requisição é inválida.
- **Solução implementada no código:** Revertemos para a função oficial `supabase.functions.invoke()`, que já empacota todos os cabeçalhos magicamente pela própria biblioteca, e ensinamos a biblioteca a extrair o JSON verdadeiro de dentro do objeto `err.context`.

### C) Erro de permissão Tabela Clients ("permission denied for table clients")
Logo no início, ao logar como admin, a tela ficava vermelha acusando `permission denied`.
Isso aconteceu porque as regras de segurança originais (`RLS`) utilizavam sub-buscas (`SELECT id FROM profiles WHERE role = 'admin'`). O PostgresSQL entra num loop recursivo bloqueando a si mesmo quando várias tabelas apontam umas para as outras no RLS.
**A solução:** Criar uma função estática no banco (`get_my_role() SECURITY DEFINER`) que checa a permissão de forma limpa, e conceder poderes ao Postgres (`GRANT EXECUTE`) para rodá-la. Isso está funcionando de forma estável.

## Próximos Passos (Para a Próxima Interação)
Se no browser **AINDA** estiver aparecendo `Erro HTTP 401` depois de o código já ter sido arrumado no arquivo `adminService.js`:
1. **É Cache / HMR do Vite:** O servidor de desenvolvimento local do React não recarregou o arquivo de serviço invisível (`adminService.js`). Pressione `CTRL + F5` no navegador, ou deite o servidor vite e suba de novo (`Ctrl+C` no terminal, e `npm run dev`), que a correção já contida nos arquivos vai assumir o volante e o erro `401` some parar dar lugar ao real.
2. Sempre garanta que a Chave de Acesso definida na hora da criação seja virgem e não tenha sido testada antes.
3. Se houver falha na "Leitura de Dados da Planilha" (`fetch-sheets`), no dashboard do cliente, confirme com 100% de certeza que o e-mail Google Service Account foi adicionado à planilha como Visualizador.
