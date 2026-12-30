# Política de Segurança — Toolbox

> **Declaração direta (referência `v1.39+`):** o **Toolbox** **não possui telemetria, analytics, rastreamento de uso nem envio automático de relatórios de erro (crash reporting)**. Todos os dados operacionais permanecem exclusivamente na estação de trabalho do usuário, com exceção dos 4 fluxos de rede legítimos documentados abaixo (todos controláveis ou desabilitáveis conforme política corporativa).

---

## 1. Arquitetura de Segurança

| Camada | Mecanismo Implementado | Evidência Verificável no Repositório |
|---|---|---|
| **Shell desktop** | **Tauri v2** (backend Rust + frontend WebView2/WebKitGTK) com IPC tipado e sem acesso irrestrito a Node.js no renderer. | `src-tauri/tauri.conf.json`, `src-tauri/src/lib.rs` |
| **Content Security Policy (CSP)** | Política restritiva **sem `unsafe-eval`** e **sem `unsafe-inline` em scripts** (`script-src 'self'`), bloqueando `object-src` e `frame-ancestors`. | `src-tauri/tauri.conf.json` |
| **Runtime Python Embedded (Windows)** | **Python 3.12.9 Embedded** baixado via `https://` (máx. 5 redirecionamentos) e validado antes da extração contra o **SHA-256 oficial** do SBOM Python.org: `615861fb801e8b04c847598db4e1e46e4b046295017caa37cb5486dde72b5865`. Dependências com faixas de versão delimitadas (`pywebview>=5.4,<7`, `boto3>=1.35,<2`, `requests>=2.32,<3`) e extração via `execFileSync` (sem interpolação de shell). | `scripts/setup-embedded-python.js` |
| **Atualizações assinadas** | Auto-updater do Tauri v2 verifica assinatura criptográfica **minisign** em todo pacote de atualização antes da aplicação. | `src-tauri/tauri.conf.json` (`plugins.updater.pubkey`) |
| **Integridade de plugins & releases** | O Marketplace valida o checksum **SHA-256** de todo pacote `.zip` quando informado no catálogo (e bloqueia a instalação se `require_plugin_sha256: true` e o hash estiver ausente). A partir de **`v1.39.1+`**, cada release também publica **`SHA256SUMS.txt`** e **SBOM CycloneDX (`sbom.cdx.json`)**. | `src-tauri/src/marketplace.rs` (`verify_plugin_sha256`), `.github/workflows/release.yml` |
| **Política corporativa opcional** | Suporte nativo a **`policy.json`** e variáveis de ambiente **`TOOLBOX_*`** para restringir Marketplace, allowlist de plugins, auto-updater, feedback e obrigatoriedade de SHA-256. | `src-tauri/src/policy.rs` |
| **CI/CD & Supply Chain** | Workflows do GitHub Actions com **actions pinadas por commit SHA completo**, `permissions: {}` no escopo global e `npm audit --omit=dev --audit-level=high` antes do build de release. | `.github/workflows/release.yml` |
| **Isolamento de plugins** | Plugins oficiais rodam como processos locais independentes (Python), em modo offline por padrão; credenciais temporárias (`temp-secret`) utilizam **AES-256-GCM + Windows DPAPI**. | `src-tauri/src/marketplace.rs`, repositório `toolbox-plugins` |
| **Sanitização de conteúdo** | Visualizadores (`markdown-viewer`, `office-viewer`, `stract-json`) aplicam allowlist anti-XSS e nunca renderizam `<svg>` externo inline nem executam scripts de documentos abertos. | Repositório `toolbox-plugins` |

### CSP Completa em Vigor (`src-tauri/tauri.conf.json`)

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://script.google.com https://script.googleusercontent.com https://api.github.com https://github.com ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
```

---

## 2. Matriz Completa e Auditável de Fluxos de Rede

Os **únicos** 4 fluxos de rede existentes no código do Toolbox são:

| # | Fluxo | Destino | Protocolo / Método | Gatilho | Dados Enviados | Referência no Código |
|---|---|---|---|---|---|---|
| **1** | **Auto-updater** | `https://github.com/rodrigolessadev/toolbox/releases/latest/download/latest.json` (e artefatos assinados referenciados no manifesto) | HTTPS `GET` | Verificação de atualização (manual ou contextual no boot) | Nenhum dado pessoal ou identificador do dispositivo; apenas cabeçalhos HTTP padrão da requisição | `src-tauri/tauri.conf.json` (`plugins.updater.endpoints`), `src-tauri/src/lib.rs` |
| **2** | **Marketplace de Plugins** | `https://raw.githubusercontent.com/rodrigolessadev/toolbox-plugins/main/catalog.json` e pacotes `.zip` em `https://github.com/rodrigolessadev/toolbox-plugins/releases/download/...` | HTTPS `GET` | Abertura do Marketplace ou clique em instalar/atualizar plugin | Nenhum dado pessoal ou identificador do dispositivo | `src-tauri/src/marketplace.rs` |
| **3** | **Feedback manual** | `VITE_FEEDBACK_WEBHOOK_URL` (Google Apps Script / Google Sheets) | HTTPS `POST` (`Content-Type: text/plain;charset=utf-8`, timeout `10s`, honeypot anti-spam) | **Exclusivamente** mediante preenchimento e clique explícito em **Enviar** pelo usuário | `action`, `type`, `message`, `email` *(opcional)*, `version`, `platform`, `page_url`, `timestamp` | `src/lib/feedback.ts` |
| **4** | **Favicon fetcher** | Domínio da URL cadastrada pelo próprio usuário em atalhos do tipo `link` | HTTP/HTTPS `GET` (timeout `5s`, apenas `content-type: image/*`, limite `200 KB`) | Cadastro/edição de atalho do tipo `link` pelo usuário | Nenhum dado pessoal além da requisição HTTP ao domínio informado pelo usuário | `src-tauri/src/favicon.rs` |

> **Observação para ambientes corporativos/proxy:** caso a rede corporativa bloqueie acesso externo ao GitHub ou Google Apps Script, o Toolbox continua funcionando integralmente em modo local (comandos, SQLite, atalhos e plugins já instalados). O catálogo do Marketplace é obtido apenas remotamente de `catalog.json` (sem catálogo legado embutido no binário; removido na `v1.39.0`).

---

## 3. Controles Corporativos (`policy.json` e Variáveis de Ambiente)

Times de TI e Segurança da Informação podem aplicar restrições declarativas sem recompilar o aplicativo por meio do módulo `src-tauri/src/policy.rs`. Quando nenhum arquivo ou variável está configurado, todos os controles permanecem no padrão permissivo.

### Ordem de Resolução do Arquivo `policy.json`

1. Caminho explícito em `TOOLBOX_POLICY_PATH` (quando definido e não vazio);
2. `policy.json` no mesmo diretório do executável;
3. **Windows:** `%ProgramData%\Toolbox\policy.json` · **Linux/macOS:** `/etc/toolbox/policy.json`.

Em seguida, variáveis de ambiente sobrescrevem individualmente as chaves carregadas do arquivo (`source: "env"`). Valores booleanos aceitam `1`/`true`/`yes`/`sim`/`on` e `0`/`false`/`no`/`nao`/`não`/`off`.

### Chaves e Variáveis Disponíveis

| Chave (`policy.json`) | Variável de Ambiente | Padrão | Efeito |
|---|---|---|---|
| `allow_marketplace` | `TOOLBOX_ALLOW_MARKETPLACE` | `true` | Quando `false`, desabilita exibição e instalação de plugins no Marketplace. |
| `allowed_plugins` | `TOOLBOX_ALLOWED_PLUGINS` *(vírgula)* | `[]` *(sem restrição)* | Allowlist de IDs permitidos (normalizada em lowercase/trim). Quando vazia, permite todos os plugins oficiais. |
| `allow_auto_update` | `TOOLBOX_ALLOW_AUTO_UPDATE` | `true` | Quando `false`, desabilita verificação/instalação de atualizações automáticas. |
| `allow_feedback` | `TOOLBOX_ALLOW_FEEDBACK` | `true` | Quando `false`, desabilita o formulário manual de Feedback. |
| `require_plugin_sha256` | `TOOLBOX_REQUIRE_PLUGIN_SHA256` | `false` | Quando `true`, bloqueia instalação de qualquer plugin cujo `.zip` não possua `sha256` válido no catálogo. |

### Exemplo Restritivo Recomendado para Homologação Corporativa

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

## 4. Política de Atualizações & Artefatos de Integridade

- Novas versões são publicadas via tag `v*` no repositório oficial `rodrigolessadev/toolbox`, passando previamente por `typecheck`, `lint`, `lint:css`, testes Vitest, testes Rust (`cargo test`), `npm audit --omit=dev --audit-level=high` e verificação de paridade Windows/Linux/`latest.json`.
- Pacotes de atualização são validados via assinatura pública **minisign** configurada em `src-tauri/tauri.conf.json`.
- A partir de **`v1.39.1+`**, cada release anexa **`SHA256SUMS.txt`** (hashes SHA-256 dos instaladores) e **`sbom.cdx.json`** (SBOM CycloneDX gerado via `anchore/sbom-action`).
- Plugins são versionados e publicados de forma independente em `rodrigolessadev/toolbox-plugins`, também acompanhados de **`SHA256SUMS.txt`** e **`sbom.cdx.json`**, e só são baixados/atualizados sob ação do usuário no Marketplace (com validação SHA-256 em `verify_plugin_sha256`).

---

## 5. Como Reportar uma Vulnerabilidade

Por favor, **não** abra issues públicas com detalhes exploráveis de segurança.

1. Utilize o canal privado **GitHub Security Advisories** do repositório:  
   `https://github.com/rodrigolessadev/toolbox/security/advisories/new`
2. Inclua, sempre que possível:
   - Versão do Toolbox e do plugin (se aplicável);
   - Sistema operacional e formato do instalador (`.exe`, `.msi`, `.deb`, `.AppImage`);
   - Passos mínimos para reprodução e impacto estimado.
3. Correções confirmadas são priorizadas em branch dedicada, cobertas por teste de regressão e publicadas em versão `patch` com notas de release transparentes.

---

## 6. Documentos Relacionados & Ficha de Homologação

- **Privacidade, LGPD, retenção e exclusão de dados:** [PRIVACY.md](./PRIVACY.md)
- **Política de assinatura e integridade de releases:** [CODE_SIGNING_POLICY.md](./CODE_SIGNING_POLICY.md)
- **Página pública consolidada e Ficha de Homologação preenchível:** `/docs/security` no site oficial (`https://toolbox-nine-phi.vercel.app/docs/security`)
