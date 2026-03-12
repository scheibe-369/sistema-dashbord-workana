# Product Requirements Document (PRD)

**Projeto:** Sistema de Amostragem de Dados e Dashboard Multi-Cliente  
**Cliente:** Equipe Avanço ("Em progresso pela vida")  
**Data:** 12 de Março de 2026  
**Autor:** Manus AI

---

## 1. Introdução e Propósito
O presente documento descreve os requisitos para o desenvolvimento de um sistema de amostragem de dados e visualização em formato de dashboard para a **Equipe Avanço**. O objetivo principal do sistema é automatizar a extração de dados operacionais e de plantões médicos a partir de planilhas do Google Sheets e apresentá-los de forma visual, organizada e segura para os clientes finais da empresa.

Atualmente, os dados são consolidados em planilhas que são constantemente atualizadas. O novo sistema visa criar uma camada de apresentação profissional (dashboard) que reflita a identidade visual da Equipe Avanço, garantindo que cada cliente tenha acesso exclusivo apenas aos seus próprios dados por meio de links seguros e credenciais de acesso geradas por administradores.

## 2. Público-Alvo e Personas
O sistema atenderá a dois perfis principais de usuários:

| Persona | Descrição | Necessidades Principais |
| :--- | :--- | :--- |
| **Administrador** (Equipe Avanço) | Profissional interno responsável pela gestão do sistema. | Integrar planilhas, gerar links exclusivos e criar credenciais. |
| **Cliente Final** (Ex: Dunkel) | Gestor ou representante da empresa contratante. | Acesso fácil, rápido e seguro a relatórios visuais atualizados. |

## 3. Escopo do Produto e Funcionalidades

### 3.1. Integração de Dados (Data Pipeline)
O sistema deve possuir uma integração robusta com a **API do Google Sheets**.
- **Colunas obrigatórias:**
    - Descrição de Atendimentos
    - Informações Adicionais / Sugestões de Melhorias
    - Nome do Profissional
    - Data do Plantão

### 3.2. Gestão de Acesso e Multi-Tenancy
- **Geração de Links:** Administrador gera link único por cliente.
- **Controle de Credenciais:** Nome de usuário e senha por cliente.
- **Autenticação:** Acesso restrito via login.

### 3.3. Visualização de Dados (Dashboard)
Tema **Dark Mode**, interface limpa e profissional.
- **Header:** Logo (Equipe Avanço), Nome do Cliente, Filtro de Período.
- **Gráficos:**
    - Quantidade Mensal de Serviços (Barras Horizontais).
    - Qtd Total de Atendimentos Diários (Barras Verticais).
- **Cards (KPI):** Total de Atendimentos.
- **Tabelas:**
    - Sugestões de Melhoria (Data + Sugestão).
    - Detalhamento de Atendimentos (Data + Profissional + Descrição).

## 4. Requisitos de Design e Interface (UI/UX)
- **Identidade Visual:** Logos fornecidas, paleta azul e rosa/vermelho sobre fundo escuro.
- **Responsividade:** Desktop, Tablet e Mobile.
- **SPA:** Single Page Application para foco total nos dados.

## 5. Requisitos Técnicos
- **Backend:** Node.js ou Python.
- **Frontend:** React ou Vue.js com bibliotecas de gráficos (Chart.js/ApexCharts).
- **Banco de Dados:** Relacional (PostgreSQL) - **Sugestão: Supabase**. Armazena credenciais e mapeamentos.
- **Segurança:** Criptografia (bcrypt) e tokens JWT.

## 6. Riscos e Premissas
- **Estrutura de Dados:** Mudanças na planilha exigem manutenção.
- **API Limits:** Necessidade de caching para evitar bloqueios do Google.
- **Qualidade de Dados:** O dashboard depende da integridade da planilha.

## 7. Critérios de Aceite
1. Leitura de dados via Google Sheets sem erros.
2. Admin cria cliente, link e senha.
3. Cliente autentica e vê apenas seus dados.
4. Renderização correta dos 5 componentes visuais.
5. Filtro de datas funcionando globalmente.
