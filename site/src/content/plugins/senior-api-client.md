---
id: "senior-api-client"
name: "Senior X API Client"
description: "Cliente de APIs especializado em Senior X Bridge e JobConvo API v2 com login Bearer em memória, OpenAPI/Swagger e diagnóstico de genericError."
version: "1.2.0"
author: "Rodrigo Lessa"
language: "python"
command: "senior-api-client"
icon: "send"
tags: ["plugin", "senior-api-client"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/senior-api-client-1.2.0/senior-api-client.zip"
updated_at: "2026-12-30"
---

# 📡 Senior X API Client

O **Senior X API Client** é um cliente HTTP offline-first especializado nos fluxos reais de integração e suporte do ecossistema **Senior** — **Senior X Platform (Bridge)** e **JobConvo API v2** — com autenticação Bearer em memória, leitura de contratos **OpenAPI/Swagger** (`.json`/`.yaml`), validação pré-envio e diagnóstico inteligente de erros **`genericError`**.

> **Requisito mínimo:** Toolbox **`v1.39.0`** ou superior.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Instale pelo **Marketplace de Plugins** (caso ainda não esteja instalado).
3. Digite `senior-api-client` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

### 1. Construtor de Requisições & Presets de Ambiente
- **Senior X Bridge:** monta automaticamente `https://{host}/t/{tenant}/bridge/1.0/rest/{domain}/{service}/{kind}/{primitive}` (`kind`: `queries` | `actions` | `entities`).
- **JobConvo API v2:** base `https://app.jobconvo.com/pt-br/api/v2/` com atalho para importar o Swagger público (`https://app.jobconvo.com/pt-br/api/v2/public/swagger/`).
- **URL livre:** permite testar qualquer endpoint `http://` ou `https://`.
- Métodos `GET`, `POST`, `PUT`, `PATCH` e `DELETE`, Query Params, Headers e Body JSON com **CodeMirror 6 offline** (Dracula / claro / escuro).

### 2. Autenticação Integrada (Bearer Token em Memória)
- Modal **Autenticar** para obter `access_token`, `refresh_token` e `expires_in` via:
  - `POST https://{host}/t/{tenant}/bridge/1.0/rest/platform/authentication/actions/login` (Bridge); ou
  - `POST https://api.senior.com.br/platform/authentication/login` (opcional).
- Contador regressivo de expiração em tempo real, injeção automática de `Authorization: Bearer <token>`, **Renovar sessão** (`refresh_token`), **Token manual**, **API Key (`X-API-Key` ou header customizado)**, **Basic Auth**, **Login POST configurável** (extrai `token`, `access_token` ou `access`) e **Sair / Limpar token**.
- Dica visual automática dos esquemas de autenticação (`securitySchemes` / `securityDefinitions`) quando presentes no contrato OpenAPI/Swagger importado.
- **Zero persistência de segredos:** senhas, API keys, Basic Auth e tokens permanecem **exclusivamente em memória** e são descartados ao fechar a janela ou clicar em **Sair**.

### 3. Regras da API via OpenAPI / Swagger (Local ou URL)
- Importe contratos **`.json` ou `.yaml`** de **arquivo local** (inclusive APIs privadas/offline) ou **URL explícita** informada pelo usuário.
- Aba **Regras da API** exibindo **`Campo | Tipo | Obrigatório | Formato/Enum | Descrição`**.
- Aba **Endpoints** pesquisável com filtro por texto (`path`, resumo, tag) e por método HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`): clicar em um item preenche automaticamente **Método**, **URL completa** (preservando `{id}`) e carrega suas **Regras da API**.
- Botão **Gerar payload exemplo** preenchendo o Editor CodeMirror 6 com a estrutura esperada.

### 4. Validação Pré-Envio & Diagnóstico de Erros
- **Pré-envio:** valida o JSON local contra o schema OpenAPI carregado antes de enviar.
- **Pós-erro (`400`/`422`):** interpreta **`genericError` da Senior X** (`message`, `reason`, `errorCode`, `fieldErrors[]`, `dependency`), além de **DRF/JobConvo**, **RFC 7807** e **FastAPI**.
- Cruza os erros com o contrato exibindo **`Campo | Problema | Tipo esperado | Recebido`** com botão **Inserir campos faltantes no JSON**.

### 5. Resposta, Favoritos, Histórico & Integração
- Exibe status HTTP, tempo (`ms`), tamanho, headers e body formatado (CodeMirror 6 read-only).
- Botão **Abrir no Stract JSON** (quando o plugin `stract-json` estiver instalado).
- **Favoritos e Histórico** persistidos exclusivamente no **SQLite Central do Toolbox (`toolbox.db`, Abordagem B)**, com botão **Limpar histórico**.

---

## 🛡️ Segurança, Privacidade & LGPD

- **Zero telemetria, analytics ou crash reporting.**
- Requisições HTTPS partem **somente** para os endpoints acionados manualmente pelo usuário.
- Payloads/respostas de APIs podem conter dados pessoais (colaboradores, candidatos, clientes): todo armazenamento é **100% local**, com botão explícito **Limpar histórico**.
- Headers sensíveis (`Authorization`, `Cookie`, `Set-Cookie`, `X-Api-Key`, `Proxy-Authorization`) e campos secretos de body (`password`, `senha`, `access_token`, `refresh_token`, `client_secret`, `token`, `secret`) são **sanitizados automaticamente** antes de gravar no histórico ou em logs.
- Logs técnicos diários (`senior-api-client-DD-MM-YYYY.log`) seguem **retenção automática de 7 dias**.
- Renderização segura de respostas, erros e descrições OpenAPI via `textContent` e CodeMirror 6 (sem `innerHTML` bruto).

---

## ⚠️ Limitações

- Apenas **URLs `http://` e `https://`** são permitidas; respostas e contratos têm limite de **10 MB** e timeout configurável (padrão `30s`).
- O parser YAML interno cobre subconjuntos comuns de OpenAPI/Swagger sem exigir dependências extras; contratos YAML altamente complexos podem usar `PyYAML` (se instalado) ou formato `.json`.
- Tokens não são persistidos entre reinicializações (por decisão de segurança).

---

<!-- docs-sync:start -->
<!-- docs-sync: v1.2.0 -->

## 🆕 Novidades na v1.2.0

## Senior X API Client v1.2.0

### Novidades
- **Ajustes no modal Autenticar:**
  - Abas renomeadas para **`JobConvo`** (botão `Aplicar Auth JobConvo`) e **`Login POST JobConvo`**.
  - Modo **`Direto (api.senior.com.br)`** definido como padrão no Login Senior X, ocultando/desabilitando `Host` e `Tenant` até que o modo `Bridge` seja selecionado.
  - Abertura automática da aba coerente com o **Preset** ativo (`Senior X Bridge` → `Login Senior X`; `JobConvo API v2` → `JobConvo`; `URL livre` → mantém última aba ou `Bearer / API Key`).
  - Feedback visual (`loading`/`disabled`) nos botões assíncronos de autenticação e carregamento de catálogo/Swagger.
- **Catálogo em cascata `Produto → Categoria → Endpoints` (`dev.senior.com.br`):**
  - Carregamento manual a partir de `https://dev.senior.com.br/apis_privadas/` com allowlist HTTPS estrita, bloqueio de redirecionamentos externos, limite de `10 MB`, cache em memória (TTL 15 min) e fallback para importação local `.json`/`.yaml`.
- **Sincronização Senior X Bridge:**
  - Substituição automática de `/t/senior.com.br/` e `/t/{tenant}/` pelo `tenant` ativo ao clicar em um endpoint, mantendo o preset `Senior X Bridge` e preenchendo os 6 campos estruturados.
<!-- docs-sync:end -->
