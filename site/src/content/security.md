---
title: Segurança, Privacidade & LGPD
description: Fluxos de rede auditáveis, arquitetura de segurança, política LGPD, retenção de dados locais e ficha de homologação do Toolbox.
---

# Segurança, Privacidade & LGPD

> **Declaração direta (referência `v1.39+`):** o **Toolbox** **não possui telemetria, analytics, rastreamento de uso nem crash reporting automático**. O aplicativo é 100% local e realiza exclusivamente os 4 fluxos de rede legítimos documentados nesta página (controláveis via política corporativa opcional `policy.json`).

Esta página espelha publicamente os documentos [`SECURITY.md`](https://github.com/rodrigolessadev/toolbox/blob/main/SECURITY.md), [`PRIVACY.md`](https://github.com/rodrigolessadev/toolbox/blob/main/PRIVACY.md) e [`CODE_SIGNING_POLICY.md`](https://github.com/rodrigolessadev/toolbox/blob/main/CODE_SIGNING_POLICY.md) do repositório oficial para consulta direta por times de Segurança da Informação, Privacidade e Homologação.

---

## 1. Arquitetura de Segurança

| Camada | Controle Implementado | Referência Verificável |
|---|---|---|
| **Shell desktop** | **Tauri v2** (backend Rust + frontend WebView2/WebKitGTK) com IPC tipado e sem acesso direto a Node.js no renderer. | `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs` |
| **CSP restritiva** | `script-src 'self'` (sem `unsafe-eval` e sem `unsafe-inline` em scripts), `object-src 'none'` e `frame-ancestors 'none'`. | `src-tauri/tauri.conf.json` |
| **Python 3.12.9 Embedded (Windows)** | Download apenas via `https://` (máx. 5 redirecionamentos) e validação contra o **SHA-256 oficial** (`615861fb801e8b04c847598db4e1e46e4b046295017caa37cb5486dde72b5865`). Dependências com faixas delimitadas (`pywebview>=5.4,<7`, `boto3>=1.35,<2`, `requests>=2.32,<3`). | `scripts/setup-embedded-python.js` |
| **Auto-updater assinado** | Verificação de assinatura criptográfica **minisign** antes de aplicar atualizações. | `src-tauri/tauri.conf.json` |
| **Integridade de plugins & releases** | Validação **SHA-256** de `.zip`s no Marketplace (`verify_plugin_sha256`, bloqueio obrigatório com `require_plugin_sha256: true`). A partir de **`v1.39.1+`**, releases publicam **`SHA256SUMS.txt`** e **SBOM CycloneDX (`sbom.cdx.json`)**. | `src-tauri/src/marketplace.rs`, `.github/workflows/release.yml` |
| **Política corporativa (`policy.json`)** | Controle declarativo de Marketplace, allowlist de plugins, auto-updater, feedback e obrigatoriedade de SHA-256 via arquivo ou env vars `TOOLBOX_*`. | `src-tauri/src/policy.rs` |
| **CI/CD & Supply Chain** | GitHub Actions pinadas por **commit SHA completo**, `permissions: {}` no topo do workflow e `npm audit --omit=dev --audit-level=high`. | `.github/workflows/release.yml` |
| **Credenciais temporárias** | Plugin `temp-secret` protege segredos localmente com **AES-256-GCM + Windows DPAPI**. | Repositório `toolbox-plugins` |
| **Anti-XSS em visualizadores** | Plugins `markdown-viewer`, `office-viewer` e `stract-json` usam allowlist de tags/atributos e exibem `<svg>` somente via `<img>` (nunca inline). | Repositório `toolbox-plugins` |

### CSP Completa em Vigor (`src-tauri/tauri.conf.json`)

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://api.github.com https://github.com ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

---

## 2. Fluxos de Rede Auditáveis (Unicamente 4)

| # | Fluxo | Destino | Protocolo / Método | Gatilho | Dados Enviados |
|---|---|---|---|---|---|
| **1** | **Auto-updater** | `https://github.com/rodrigolessadev/toolbox/releases/latest/download/latest.json` | HTTPS `GET` | Verificação de atualização | Nenhum dado pessoal ou identificador do dispositivo |
| **2** | **Marketplace** | `https://raw.githubusercontent.com/rodrigolessadev/toolbox-plugins/main/catalog.json` e `.zip` em `github.com/rodrigolessadev/toolbox-plugins/releases/download/...` | HTTPS `GET` | Abertura do Marketplace / clique em instalar ou atualizar | Nenhum dado pessoal ou identificador do dispositivo |
| **3** | **Feedback manual** | `VITE_FEEDBACK_WEBHOOK_URL` (Google Apps Script / Sheets) | HTTPS `POST` (`text/plain;charset=utf-8`, timeout `10s`) | **Exclusivamente** mediante clique em **Enviar** | `action`, `type`, `message`, `email` *(opcional)*, `version`, `platform`, `page_url`, `timestamp` |
| **4** | **Favicon fetcher** | Domínio cadastrado pelo próprio usuário em atalhos `link` | HTTP/HTTPS `GET` (timeout `5s`, apenas `image/*`, máx. `200 KB`) | Cadastro/edição de atalho `link` | Requisição HTTP ao domínio informado pelo usuário |

> **Modo offline / proxy corporativo:** caso o acesso ao GitHub ou ao Google Apps Script esteja bloqueado, o aplicativo continua operando normalmente com comandos locais, SQLite e plugins já instalados. O catálogo do Marketplace é carregado exclusivamente da origem remota `catalog.json` (sem catálogo legado embutido no binário; removido na `v1.39.0`).

---

## 3. Controles Corporativos (`policy.json` e Variáveis de Ambiente)

Times de TI e Segurança podem restringir recursos de rede e plugins sem recompilar o aplicativo (`src-tauri/src/policy.rs`). Sem arquivo nem variáveis configuradas, todos os controles permanecem permissivos.

### Ordem de Resolução do `policy.json`

1. Caminho informado em `TOOLBOX_POLICY_PATH`;
2. `policy.json` ao lado do executável;
3. **Windows:** `%ProgramData%\Toolbox\policy.json` · **Linux/macOS:** `/etc/toolbox/policy.json`.

Variáveis de ambiente sobrescrevem individualmente as chaves do arquivo (`1`/`true`/`yes`/`sim`/`on` e `0`/`false`/`no`/`nao`/`não`/`off`).

| Chave (`policy.json`) | Variável de Ambiente | Padrão | Efeito |
|---|---|---|---|
| `allow_marketplace` | `TOOLBOX_ALLOW_MARKETPLACE` | `true` | Quando `false`, desabilita exibição e instalação no Marketplace. |
| `allowed_plugins` | `TOOLBOX_ALLOWED_PLUGINS` *(vírgula)* | `[]` | Allowlist de IDs permitidos (lowercase/trim). Vazia = sem restrição. |
| `allow_auto_update` | `TOOLBOX_ALLOW_AUTO_UPDATE` | `true` | Quando `false`, desabilita atualização automática. |
| `allow_feedback` | `TOOLBOX_ALLOW_FEEDBACK` | `true` | Quando `false`, desabilita o formulário manual de Feedback. |
| `require_plugin_sha256` | `TOOLBOX_REQUIRE_PLUGIN_SHA256` | `false` | Quando `true`, exige checksum `sha256` válido no catálogo para instalar qualquer plugin. |

### Exemplo Restritivo para Homologação (TI)

```json
{
  "allow_marketplace": true,
  "allowed_plugins": ["converter-data", "stract-json", "markdown-viewer", "office-viewer"],
  "allow_auto_update": false,
  "allow_feedback": false,
  "require_plugin_sha256": true
}
```

---

## 4. Privacidade, LGPD & Retenção Local

- **Declaração transparente:** o Toolbox é **100% local e sem nuvem própria**, mas **pode** abrir, exibir ou armazenar localmente dados pessoais inseridos, colados ou importados pelo próprio usuário (logs, documentos, planilhas, comandos e credenciais temporárias em `temp-secret`).
- **Controle exclusivo do usuário:** o envio externo ocorre apenas no formulário manual de Feedback (opcional e desabilitável via política corporativa). Não há telemetria nem crash reporting.
- **Painel nativo na interface:** em **Configurações → Privacidade & Dados**, o usuário visualiza os caminhos locais exatos e pode limpar histórico/cache local com confirmação explícita.

### Mapa de Armazenamento e Retenção

- **Windows:** `%APPDATA%\com.toolbox.desktop\`
- **Linux / macOS:** `~/.local/share/com.toolbox.desktop/` e `~/.toolbox/`

| Artefato | Conteúdo | Retenção |
|---|---|---|
| `toolbox.db` | Comandos, histórico, configurações e dados estruturados de plugins | Até exclusão pelo usuário |
| `logs/` | Logs diários (`toolbox-DD-MM-YYYY.log` e logs dos plugins) | **Automática: 7 dias** (`LOG_RETENTION_DAYS = 7`) |
| `plugins/` | Plugins instalados pelo usuário | Enquanto instalados |
| `editor_themes/` | Temas de cores compartilhados | Até exclusão pelo usuário |
| `*_session/` | Sessões / Hot Exit dos plugins (`markdown-viewer`, `stract-json`, `office-viewer` — sem `base64`/binários para mídia e Office) | Até fechar aba / limpar sessão |
| `Backups` (`OneDrive\Toolbox\Backups`, `Documents\Toolbox Backups`, `~/.toolbox_backup`) | Backups locais acionados pelo usuário | Sob controle do usuário *(se OneDrive estiver ativo, segue a política de sincronização do OneDrive corporativo/pessoal)* |

### Exclusão Total

**Windows (PowerShell):**

```powershell
Remove-Item -Recurse -Force "$env:APPDATA\com.toolbox.desktop" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:USERPROFILE\Documents\Toolbox Backups" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:USERPROFILE\.toolbox_backup" -ErrorAction SilentlyContinue
```

**Linux:**

```bash
rm -rf ~/.local/share/com.toolbox.desktop ~/.toolbox ~/.toolbox_backup
```

---

## 5. Ficha de Homologação (Template Preenchível)

Copie e preencha o registro abaixo a cada ciclo de avaliação de segurança/homologação interna:

| Campo | Registro da Avaliação |
|---|---|
| **Data da avaliação** | `____/____/202__` |
| **Responsável / Área** | `________________________________` |
| **Versão do Toolbox avaliada** | `v__________` *(ex.: `v1.39.1`)* |
| **Commit SHA (`toolbox`)** | `________________________________________` |
| **Sistema operacional / Arquitetura** | `[ ] Windows 10/11 x64` · `[ ] Linux x86_64` |
| **Instalador avaliado** | `[ ] .exe (NSIS)` · `[ ] .msi` · `[ ] .deb` · `[ ] .AppImage` |
| **SHA-256 do instalador (`SHA256SUMS.txt`)** | `________________________________________________________________` |
| **SBOM CycloneDX (`sbom.cdx.json`) anexado?** | `[ ] Sim` · `[ ] Não` · `[ ] N/A` |
| **Assinatura minisign verificada?** | `[ ] Sim` · `[ ] Não` · `[ ] N/A` |
| **Política corporativa (`policy.json` / `TOOLBOX_*`) aplicada?** | `[ ] Sim` · `[ ] Não` · `[ ] N/A` |
| **Fluxos de rede validados em proxy/firewall?** | `[ ] Updater` · `[ ] Marketplace` · `[ ] Feedback` · `[ ] Favicon` |
| **Resultado da homologação** | `[ ] Aprovado` · `[ ] Aprovado com ressalvas` · `[ ] Reprovado` |

### Escopo de Plugins Permitidos (8 Plugins Oficiais)

| Permitido | Plugin ID | Nome | Versão Avaliada | SHA-256 do `.zip` |
|---|---|---|---|---|
| `[ ]` | `converter-data` | Converter Data | `______` | `____________________` |
| `[ ]` | `stract-json` | Stract JSON | `______` | `____________________` |
| `[ ]` | `logon-aws` | Logon AWS & Port Forwarding | `______` | `____________________` |
| `[ ]` | `markdown-viewer` | Visualizador de Markdown | `______` | `____________________` |
| `[ ]` | `tarefas` | Tarefas | `______` | `____________________` |
| `[ ]` | `temp-secret` | Credenciais Temporárias | `______` | `____________________` |
| `[ ]` | `quick-chat` | Quick Chat | `______` | `____________________` |
| `[ ]` | `office-viewer` | Visualizador de Documentos | `______` | `____________________` |

---

## 6. Reporte de Vulnerabilidades

Para reportar falhas de segurança de forma privada, utilize:  
[GitHub Security Advisories — rodrigolessadev/toolbox](https://github.com/rodrigolessadev/toolbox/security/advisories/new)
