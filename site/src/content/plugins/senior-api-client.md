---
id: "senior-api-client"
name: "Senior X API Client"
description: "Cliente de APIs especializado em Senior X Bridge e JobConvo API v2 com login Bearer em memória, OpenAPI/Swagger e diagnóstico de genericError."
version: "1.0.0"
author: "Rodrigo Lessa"
language: "python"
command: "senior-api-client"
icon: "send"
tags: ["plugin", "senior-api-client"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/senior-api-client-1.0.0/senior-api-client.zip"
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
- Contador regressivo de expiração em tempo real, injeção automática de `Authorization: Bearer <token>`, **Renovar sessão** (`refresh_token`), **Token manual** e **Sair / Limpar token**.
- **Zero persistência de segredos:** senhas e tokens permanecem **exclusivamente em memória** e são descartados ao fechar a janela ou clicar em **Sair**.

### 3. Regras da API via OpenAPI / Swagger (Local ou URL)
- Importe contratos **`.json` ou `.yaml`** de **arquivo local** (inclusive APIs privadas/offline) ou **URL explícita** informada pelo usuário.
- Aba **Regras da API** exibindo **`Campo | Tipo | Obrigatório | Formato/Enum | Descrição`**.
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
<!-- docs-sync: v1.0.0 -->

## 🆕 Novidades na v1.0.0

## Senior X API Client v1.0.0

Lançamento inicial do cliente de APIs especializado em **Senior X Bridge** e **JobConvo API v2** (100% Python stdlib + CodeMirror 6 offline).

### Principais recursos
- **Presets de URL:** `Senior X Bridge` (`host/tenant/domain/service/kind/primitive`), `JobConvo API v2` e `URL livre` (`http://`/`https://`).
- **Autenticação Bearer em memória:** login Senior X (Bridge/Direto), `refreshToken`, token Bearer manual, contador regressivo e limpeza automática ao fechar a janela (sem gravar credenciais em disco, SQLite ou logs).
- **OpenAPI/Swagger:** importação local e por URL (`.json`/`.yaml`), tabela de regras do endpoint, gerador de payload exemplo e validação pré-envio.
- **Diagnóstico de erros:** suporte a Senior X `genericError`, DRF/JobConvo, RFC 7807 e FastAPI, com inserção automática de campos faltantes no JSON.
- **Persistência central e integração:** Favoritos e Histórico sanitizado no SQLite Central (Abordagem B), logger diário com retenção de 7 dias e botão **Abrir no Stract JSON**.

## What's Changed
* feat(ci): atualizar sha256 em catalog.json automaticamente no release by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/395
* feat(senior-api-client): novo plugin cliente de APIs para Senior X e JobConvo (#390) by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/396


**Full Changelog**: https://github.com/rodrigolessadev/toolbox-plugins/compare/office-viewer-1.1.0...senior-api-client-1.0.0
<!-- docs-sync:end -->
