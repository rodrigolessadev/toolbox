## v1.41.1 - 2026-12-30 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.1/Toolbox_1.41.1_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.1/toolbox_1.41.1_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.1/Toolbox_1.41.1_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.41.1

### Correções
- **Instalador Windows MSI (WiX):** corrigidas as violações ICE64/ICE69 em `src-tauri/windows/startmenu.wxs` utilizando `explorer.exe` + `Arguments` para os atalhos **Pasta de Logs** e **Pasta de Plugins** (sem criar/remover diretórios em `AppDataFolder`).
- **Observabilidade de CI:** habilitado `--verbose` no build Tauri Windows em `release.yml` para diagnóstico imediato de erros do `light.exe`.

</details>

## v1.41.0 - 2026-12-30 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.0/Toolbox_1.41.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.0/toolbox_1.41.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.41.0/Toolbox_1.41.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.41.0

### Novidades
- **Pasta `Toolbox` no Menu Iniciar do Windows (NSIS `.exe` e WiX `.msi`):**
  - Agrupa os atalhos **Toolbox**, **Pasta de Logs** (`%APPDATA%\com.toolbox.desktop\logs`) e **Pasta de Plugins** (`%APPDATA%\com.toolbox.desktop\plugins`).
  - Garante a criação prévia de `logs\` e `plugins\` durante a instalação (evita atalhos quebrados antes da 1ª execução).
  - No MSI, suporta controle via propriedade pública `ADDSTARTMENUFOLDER=1|0` em instalações silenciosas (`msiexec`).
  - Desinstalação remove apenas os atalhos criados e a pasta vazia do Menu Iniciar, preservando dados do usuário (`toolbox.db`, logs e plugins).

</details>

## v1.40.0 - 2026-12-30 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.40.0/Toolbox_1.40.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.40.0/toolbox_1.40.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.40.0/Toolbox_1.40.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

### Novidades
- **Aba `Sistema` (`#212`):** nova aba somente leitura (sem cabeçalho nem botões de ação) exibindo apenas **Comando** e **O que abre**, com catálogo curado de `.cpl`/`.msc`/utilitários no **Windows** e utilitários filtrados pelo `PATH` no **Linux**, busca dedicada e suporte a `click`, `↑`/`↓`, `Enter` e `Ctrl + Enter`.

</details>

## v1.39.0 - 2026-12-29 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.39.0/Toolbox_1.39.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.39.0/toolbox_1.39.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.39.0/Toolbox_1.39.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.39.0

### Segurança & Governança
- **Validação SHA-256 ponta a ponta no Marketplace:** o app agora encaminha e valida o hash `sha256` declarado no `catalog.json` antes de extrair qualquer pacote de plugin (com opção corporativa `require_plugin_sha256`).
- **Política corporativa opcional (`policy.json` / env vars):** permite controlar `allow_marketplace`, `allowed_plugins`, `allow_auto_update`, `allow_feedback` e `require_plugin_sha256` sem recompilar o aplicativo. Quando restrito, a interface exibe *"Gerenciado por política corporativa"*.
- **Limpeza de fallback legado:** removida a lista hardcoded antiga de plugins descontinuados em `marketplace.rs`.

### Privacidade
- **Nova seção Configurações → Privacidade & Dados:** exibe caminhos locais (`toolbox.db`, `logs/`, `plugins/`), resumo de retenção (logs: 7 dias) e botão **Limpar histórico e cache local** com confirmação explícita (preservando comandos cadastrados).

</details>

## v1.38.0 - 2026-12-29 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.38.0/Toolbox_1.38.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.38.0/toolbox_1.38.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.38.0/Toolbox_1.38.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.38.0

### Novidades
- **Automação de documentação de plugins (`plugin-docs-sync`):**
  - Novo workflow `.github/workflows/plugin-docs-sync.yml` acionado por `repository_dispatch` (`types: [plugin-docs-sync]`) e `workflow_dispatch` manual (com suporte a `dry_run`).
  - Atualização segura de `site/src/content/plugins/<plugin_id>.md` via `scripts/update-plugin-doc.py`: preserva chaves customizadas do frontmatter (ex.: `has_standalone_windows`) e todo o corpo Markdown manual, gerenciando de forma idempotente apenas o bloco de novidades da versão.
  - Criação automática de páginas para novos plugins a partir de `README.md` (ou fallback com manifesto e notas de release), compatível com o schema Astro (`site/src/content.config.ts`).
  - Validação automática do build do site e abertura/atualização de PR na branch `docs/plugin-<plugin_id>-v<version>` com label `documentation`, link para a release e checklist editorial.

</details>

## v1.37.1 - 2026-12-23 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.1/Toolbox_1.37.1_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.1/toolbox_1.37.1_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.1/Toolbox_1.37.1_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.37.1

### Fixed
- **Release Windows com Python Embedded (#187):** Adicionados `actions/setup-python` (`3.12`, SHA fixado) e `npm run prepare:runtime` ao job `release` (exclusivamente em `windows-latest`) antes de `tauri-apps/tauri-action`, garantindo que o instalador Windows empacote `python.exe` e as dependências (`pywebview`, `boto3`, `requests`) sem exigir instalação global na máquina do usuário.
- **Verificação de ABI 3.12 (#187):** `scripts/setup-embedded-python.js` agora valida que o interpretador usado pelo `pip` é Python `3.12` antes de instalar pacotes em `Lib/site-packages`, e o workflow de release falha caso sejam detectados binários `.pyd` incompatíveis (ex.: `cp313`).

</details>

## v1.37.0 - 2026-12-21 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.0/Toolbox_1.37.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.0/toolbox_1.37.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.37.0/Toolbox_1.37.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox v1.37.0

### Security
- Habilitada Content Security Policy (`app.security.csp`) restritiva no Tauri v2 (sem `unsafe-eval` e com `script-src 'self'`), movendo o script de inicialização de tema para `public/theme-init.js`.
- `scripts/setup-embedded-python.js`: validação de SHA-256 oficial do Python 3.12.9 Embedded (SBOM Python.org), restrição a `https://` com limite de redirecionamentos, dependências delimitadas (`pywebview>=5.4,<7`, `boto3>=1.35,<2`, `requests>=2.32,<3`) e substituição de `execSync` interpolado por `execFileSync`.
- GitHub Actions (`release.yml` e `ci.yml`) com todas as Actions pinadas por commit SHA completo e permissões mínimas por job (`permissions: {}` no topo; `contents: read` em validação e paridade).
- `npm audit fix` + override `tinypool@^2.2.0` (0 vulnerabilidades `high`/`critical` em dependências de produção).
- Permissões `chmod 600` nos `.env*` locais e `.gitignore` deduplicado/completo.

### Added
- `src-tauri/Cargo.lock` versionado no Git para builds reproduzíveis (`cargo test --locked`).
- Novo workflow `.github/workflows/ci.yml` validando PRs e pushes em `main`.
- Job prévio `validate` em `release.yml` e validação de existência/JSON válido de `latest.json` em `verify-release-parity`.
- Qualidade e testes de frontend: `eslint.config.js`, `stylelint.config.js`, `vitest.config.ts`, `src/test/setup.ts`, scripts `typecheck`/`lint`/`lint:css`/`test` e testes iniciais (`icons.test.ts`, `feedback.test.ts`, `Button.test.tsx`).
- `.nvmrc` (`24`), `rust-toolchain.toml` (`stable`) e `.graphifyignore`.

### Changed
- Versões alinhadas entre `package.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` e `src-tauri/tauri.conf.json`.
- `.gitattributes` normalizado (`eol=lf`; `*.ps1`/`.bat`/`.cmd` com `crlf`).
- Governança consolidada exclusivamente no `graphify` (pré-commit / fim da Etapa 3), com remoção local de `code-review-graph`, configs MCP Windows-only, diretórios duplicados de IA, backups `.toolbox_backup/`, `autoApprove` no `.vscode/settings.json` e snapshots antigos `graphify-out/2026-09-*`.
- `README.md` atualizado com os novos comandos e referência à skill enxuta `toolbox-react-tauri`.

### Fixed
- `src/App.tsx`: `prefer-const` em `targetName`.
- `src/styles/global.css`: removidas 2 declarações duplicadas (`--bg-elev-2` e `padding-top`).

</details>

## v1.36.0 - 2026-12-04 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.36.0/Toolbox_1.36.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.36.0/toolbox_1.36.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.36.0/Toolbox_1.36.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## [4.25.1] - 2026-12-04

### 🐛 Correções
- **Suporte a caminhos UNC do WSL no Windows (#124):** Corrigida a falha `ENOENT` em `C:\Windows\package.json` ao executar comandos `npm`/`npx` sobre diretórios do WSL (`\\wsl.localhost\...`), encapsulando automaticamente a execução via `pushd`/`popd` com diretório de trabalho seguro.

</details>

## v1.35.6 - 2026-09-15 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.6/Toolbox_1.35.6_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.6/toolbox_1.35.6_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.6/Toolbox_1.35.6_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

- # Toolbox v1.35.6
- Esta versão aprimora a integração do atalho global `Ctrl + Space` no ambiente WSL2, inicializando automaticamente o cliente Windows do Focus Bridge em segundo plano e garantindo a conectividade através de redes WSL2 em modo NAT.

</details>

## v1.35.5 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.5/Toolbox_1.35.5_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.5/toolbox_1.35.5_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.5/Toolbox_1.35.5_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.5

Esta versão corrige a execução de comandos, scripts e binários Windows no ambiente WSL2, eliminando o erro `Opção inválida - "/mnt".`.

---

### 🐛 Correções de Bugs & Integração WSL2

- **Execução Direta de Binários Windows (`.exe`) via WSL2 ([#160](https://github.com/rodrigolessadev/toolbox/issues/160)):**
  - Identificação de executáveis Windows montados sob `/mnt/...` e unidades Windows (`C:\...`), executando binários `.exe` existentes diretamente através do kernel WSL2 (`binfmt_misc`) sem intermediação desnecessária do `cmd.exe`.
- **Normalização de Caminhos para Host Windows ([#160](https://github.com/rodrigolessadev/toolbox/issues/160)):**
  - Conversão obrigatória de caminhos `/mnt/c/...` para o formato Windows (`C:\...`) ao repassar argumentos para `cmd.exe /c start` (consoles MMC `.msc`, `.cpl`, atalhos), `powershell.exe` (`.ps1`) e `cmd.exe /c` (`.bat`, `.cmd`).
  - Prevenção garantida contra passagem de argumentos com prefixo `/mnt/` que causavam interpretação indevida de switches no comando `start` do Windows.
- **Resolução Automática de Extensões ([#160](https://github.com/rodrigolessadev/toolbox/issues/160)):**
  - Aprimoramento de `is_windows_command` para deduzir a extensão do arquivo a partir do caminho quando fornecido vazio.

---

### 🔗 Pull Requests Relacionados

- **[PR #162](https://github.com/rodrigolessadev/toolbox/pull/162):** `fix(executor): corrigir erro opcao invalida mnt ao executar comandos e binarios windows sob wsl2` (Closes [#160](https://github.com/rodrigolessadev/toolbox/issues/160))

</details>

## v1.35.1 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.1/Toolbox_1.35.1_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.1/toolbox_1.35.1_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.1/Toolbox_1.35.1_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.1

Esta versão traz importantes correções de estabilidade, compatibilidade e experiência visual para usuários de **Linux**, **WSL2** e melhorias no site oficial de download.

---

### 🐧 Compatibilidade Linux & Empacotamento AppImage

- **Correção de Artefatos Gráficos no WebKitGTK**: Desativação do renderizador DMABuf no Linux (`WEBKIT_DISABLE_DMABUF_RENDERER=1`), eliminando as linhas diagonais em formato de 'X' que apareciam sobre inputs e selects ([#148](https://github.com/rodrigolessadev/toolbox/issues/148) via [#154](https://github.com/rodrigolessadev/toolbox/pull/154)).
- **Isolamento de Ambiente para Plugins Python**: Sanitização de variáveis de ambiente herdadas do runtime AppImage (`PYTHONHOME`, `PYTHONPATH`, `PYTHONEXECUTABLE`), garantindo que plugins do marketplace executem no ambiente Python correto sem conflitos de dependências ([#149](https://github.com/rodrigolessadev/toolbox/issues/149) via [#155](https://github.com/rodrigolessadev/toolbox/pull/155)).
- **Sanitização de Execução de Comandos Externos**: Limpeza de variáveis de sistema do AppImage (`LD_LIBRARY_PATH`, `PATH`) ao invocar ferramentas externas e comandos virtuais como o *Toolbox Release* ([#150](https://github.com/rodrigolessadev/toolbox/issues/150) via [#156](https://github.com/rodrigolessadev/toolbox/pull/156)).

---

### 🪟 Integração e Experiência sob WSL2

- **Atalho Global `Ctrl+Space` no WSL2**: Tratamento aprimorado de captura no Linux e integração com o *focus-bridge*, garantindo disparo e foco consistentes da paleta de comandos no WSL2 ([#151](https://github.com/rodrigolessadev/toolbox/issues/151) via [#157](https://github.com/rodrigolessadev/toolbox/pull/157)).
- **Abertura de Links no Navegador do Windows**: Comandos do tipo `link` acionados a partir do WSL2 agora são delegados diretamente ao navegador padrão do host Windows (`cmd.exe /c start`), com escape seguro de parâmetros de URL ([#152](https://github.com/rodrigolessadev/toolbox/issues/152) via [#158](https://github.com/rodrigolessadev/toolbox/pull/158)).

---

### 🌐 Site Oficial & Downloads

- **Correção de Crash de Hooks na Home**: Correção na ordem de execução de hooks do React que provocava a desmontagem inesperada dos botões de download após o carregamento inicial ([#153](https://github.com/rodrigolessadev/toolbox/issues/153) via [#159](https://github.com/rodrigolessadev/toolbox/pull/159)).
- **Pré-carregamento SSR e Opções Fixas**: Integração de SSR via Astro para entrega instantânea dos links de release, mantendo opções fixas e simétricas para Windows (`.exe` / `.msi`) e Linux (`.deb` / `.AppImage`).

---

**Full Changelog**: https://github.com/rodrigolessadev/toolbox/compare/v1.35.0...v1.35.1

</details>

## v1.35.4 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.4/Toolbox_1.35.4_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.4/toolbox_1.35.4_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.4/Toolbox_1.35.4_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.4

Esta versão aprimora a integração de atalhos globais de teclado no Linux e sob o ambiente WSL2, introduzindo scripts de automação em segundo plano para o WSL Focus Bridge e mecanismo de atalho alternativo de fallback.

---

### 🚀 Novas Funcionalidades e Melhorias

- **Automação e Inicialização do WSL Focus Bridge no Windows ([#151](https://github.com/rodrigolessadev/toolbox/issues/151)):**
  - Adicionados scripts em `scripts/wsl-bridge/` para iniciar o Focus Bridge em segundo plano silencioso (`start-focus-bridge.cmd`) e instalar na inicialização do Windows (`install-focus-bridge.cmd` na pasta `shell:startup`).
  - Exposto comando Tauri `get_wsl_focus_bridge_status` para consulta programática de status da ponte e da porta TCP `49152`.

---

### 🐛 Correções de Bugs e Resiliência

- **Resiliência de Atalho Global no Linux e Fallback `Alt + Space` ([#151](https://github.com/rodrigolessadev/toolbox/issues/151)):**
  - Melhorado o tratamento de erros ao registrar o atalho `Ctrl + Space` no Linux, fornecendo diagnóstico de conflito com o IBus e registrando automaticamente `Alt + Space` como atalho secundário funcional de fallback.

---

### 🔗 Pull Requests Relacionados

- **[PR #157](https://github.com/rodrigolessadev/toolbox/pull/157):** `fix(shortcut): garantir atalho ctrl+space sob wsl2 via focus-bridge e fallback linux` (Closes [#151](https://github.com/rodrigolessadev/toolbox/issues/151))

</details>

## v1.35.3 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.3/Toolbox_1.35.3_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.3/toolbox_1.35.3_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.3/Toolbox_1.35.3_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.3

Esta versão traz correção crítica na execução de comandos externos, executáveis e scripts a partir da paleta de comandos no Linux, garantindo o isolamento de variáveis de ambiente do AppImage.

---

### 🐛 Correções de Bugs e Estabilidade

- **Sanitização de Ambiente do AppImage em Comandos Externos e Scripts ([#150](https://github.com/rodrigolessadev/toolbox/issues/150)):**
  - Implementada função utilitária `sanitize_appimage_env` que remove preventivamente `PYTHONHOME` e `PYTHONPATH` antes de despachar processos em `run_raw_executable` e `run_script`.
  - Permite a inicialização perfeita de comandos externos e ferramentas virtuais (como o Toolbox-Release em `.venv/bin/python3`) sem que o interpretador do host sofra falhas de codec do sistema de arquivos (`init_fs_encoding`).

---

### 🔗 Pull Requests Relacionados

- **[PR #156](https://github.com/rodrigolessadev/toolbox/pull/156):** `fix(executor): sanitizar ambiente herdado do appimage na execucao de comandos externos` (Closes [#150](https://github.com/rodrigolessadev/toolbox/issues/150))

</details>

## v1.35.2 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.2/Toolbox_1.35.2_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.2/toolbox_1.35.2_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.2/Toolbox_1.35.2_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.2

Esta versão traz correção crítica na execução de plugins e extensões baseadas em Python baixadas do Marketplace no Linux, eliminando conflitos de variáveis de ambiente herdadas do empacotamento AppImage.

---

### 🐛 Correções de Bugs e Estabilidade

- **Isolamento de Variáveis de Ambiente do AppImage na Execução de Plugins ([#149](https://github.com/rodrigolessadev/toolbox/issues/149)):**
  - Sanitização preventiva de `PYTHONHOME` e `PYTHONPATH` nos módulos `executor` e `protocol` antes de lançar o interpretador do host ou o ambiente virtual (`.venv`) de plugins.
  - Elimina o erro crítico `Fatal Python error: Failed to import encodings module / ModuleNotFoundError: No module named 'encodings'` decorrente do apontamento indevido para o ponto de montagem temporário do AppImage.

---

### 🔗 Pull Requests Relacionados

- **[PR #155](https://github.com/rodrigolessadev/toolbox/pull/155):** `fix(executor): isolar variaveis de ambiente do appimage na execucao de plugins` (Closes [#149](https://github.com/rodrigolessadev/toolbox/issues/149))

</details>

## v1.35.0 - 2026-09-11 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.0/Toolbox_1.35.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.0/toolbox_1.35.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.35.0/Toolbox_1.35.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

# Toolbox v1.35.0

Esta versão traz melhorias substanciais na experiência de atualização automática no Linux, correções críticas no instalador de pacotes Debian e paridade completa entre Windows e Linux na landing page oficial.

---

### 🚀 Novas Funcionalidades

- **Auto-Update em Espaço de Usuário via AppImage no Linux ([#142](https://github.com/rodrigolessadev/toolbox/issues/142)):**
  - O Toolbox agora é capaz de se atualizar no Linux de forma 100% transparente e atômica quando executado como AppImage.
  - Elimina a necessidade de permissões root ou execução manual de `sudo dpkg -i`.
  - Suporta substituição in-place sobre `$APPIMAGE`, renomeação atômica (`.old`), aplicação automática de permissões executáveis (`+x`) e reinicialização automática do processo.
  - Para instalações de sistema (`.deb`), o assistente continua fornecendo a opção de download com instruções claras para atualização administrativa.

---

### 🐛 Correções de Bugs e Estabilidade

- **Resolução do Erro `not a Debian format archive` no Auto-Updater ([#143](https://github.com/rodrigolessadev/toolbox/issues/143)):**
  - Corrigido o download de pacotes `.deb` que resultava em arquivos corrompidos ou payloads HTML de erro.
  - Configurado cliente HTTP `reqwest` com cabeçalho `User-Agent: Toolbox-Desktop-Updater` e política explícita de seguimento de redirecionamentos (necessária para os links de CDN da API do GitHub Releases).
  - Implementada validação estrita do cabeçalho de assinatura Unix `ar` (`!<arch>\n`) nos pacotes `.deb`, prevenindo que arquivos inválidos ou arquivos gzip brutos (`0x1f, 0x8b`) sejam gravados como pacotes de sistema.
  - Adicionados testes unitários no backend Rust cobrindo cenários de integridade de arquivo.

---

### 🌐 Site Institucional e Instaladores

- **Correção da URL de Instalação One-Liner no Terminal ([#144](https://github.com/rodrigolessadev/toolbox/issues/144)):**
  - Corrigido o domínio quebrado `toolbox.rodrigolessa.dev` no comando de terminal para resolução dinâmica de host (`window.location.origin`) com fallback seguro para `https://toolbox-nine-phi.vercel.app`.
- **Instalador Oficial para Windows via PowerShell One-Liner ([#144](https://github.com/rodrigolessadev/toolbox/issues/144)):**
  - Adicionada aba nativa para Windows no terminal interativo da home com o comando:
    ```powershell
    irm https://toolbox-nine-phi.vercel.app/install.ps1 | iex
    ```
  - Novo script `install.ps1` que consulta a API de releases mais recente do GitHub, baixa com validação e executa o instalador oficial `.exe`.
- **Paridade Visual e Resiliência na Home ([#144](https://github.com/rodrigolessadev/toolbox/issues/144)):**
  - Botões de download do Windows e Linux mantidos com destaque primário vibrante (`btn-primary` e `is-recommended`) em todas as plataformas.
  - Otimização do estado de carregamento inicial (SSR/Loading) para evitar layout shift e links desabilitados.

---

### 🔗 Pull Requests Relacionados

- **[PR #145](https://github.com/rodrigolessadev/toolbox/pull/145):** `feat(updater): implementar auto-update in-place para appimage no linux em espaco de usuario` (Closes [#142](https://github.com/rodrigolessadev/toolbox/issues/142))
- **[PR #146](https://github.com/rodrigolessadev/toolbox/pull/146):** `fix(updater): validar cabecalho debian ar e redirecionamento no download do updater` (Closes [#143](https://github.com/rodrigolessadev/toolbox/issues/143))
- **[PR #147](https://github.com/rodrigolessadev/toolbox/pull/147):** `fix(site): corrigir url do instalador one-liner e garantir visibilidade e paridade da versao windows na home` (Closes [#144](https://github.com/rodrigolessadev/toolbox/issues/144))
```

---

### 📋 3. Checklist para Publicação

1. **Aprovar e Mesclar os PRs na branch `main`:**
   - [ ] [PR #145](https://github.com/rodrigolessadev/toolbox/pull/145) (Issue #142)
   - [ ] [PR #146](https://github.com/rodrigolessadev/toolbox/pull/146) (Issue #143)
   - [ ] [PR #147](https://github.com/rodrigolessadev/toolbox/pull/147) (Issue #144)
2. **Atualizar a Versão nos Arquivos do Projeto (após merge na `main`):**
   - No app `toolbox-release`, selecionar o repositório `toolbox` e aplicar o bump para **`1.35.0`** (ou executar a sincronização em `package.json`, `src-tauri/tauri.conf.json` e `src-tauri/Cargo.toml`).
3. **Disparar a Publicação:**
   - Iniciar o release pelo **Toolbox Release** ou criar a tag `v1.35.0` e push para disparar o pipeline do GitHub Actions que compila e assina os binários para Windows (`.exe`, `.msi`) e Linux (`.AppImage`, `.deb`).

</details>

## v1.34.0 - 2026-09-10 [Windows Setup](https://github.com/rodrigolessadev/toolbox/releases/download/v1.34.0/Toolbox_1.34.0_x64-setup.exe) | [Linux DEB](https://github.com/rodrigolessadev/toolbox/releases/download/v1.34.0/toolbox_1.34.0_amd64.deb) | [Linux AppImage](https://github.com/rodrigolessadev/toolbox/releases/download/v1.34.0/Toolbox_1.34.0_amd64.AppImage)
<details>
<summary>Ver detalhes da versao</summary>

## v1.34.0 - 2026-09-10 (Linux Multiplatform Release)

### 🐧 Toolbox v1.34.0 — Paridade Nativa Linux, WSL2 e Plataforma Multi-SO

Esta versão marca a consolidação completa da migração do Toolbox para o ecossistema Linux e WSL2, transformando o aplicativo em uma plataforma desktop verdadeiramente multiplataforma com instaladores oficiais, atualização inteligente contextual por sistema operacional, isolamento de runtimes e alta disponibilidade.

---

### 🚀 Novas Funcionalidades & Empacotamento Linux
* **Instaladores Nativos para Linux (.deb e AppImage) (Closes #122):**
  - Adicionado suporte oficial aos alvos de empacotamento `"deb"` e `"appimage"` no [tauri.conf.json](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src-tauri/tauri.conf.json), com resolução de dependências de sistema (`libwebkit2gtk-4.1`, `libgtk-3-0`, `libappindicator3-1`).
  - Geração de pacote Debian instalável via `dpkg`/`apt` e binário portátil autossuficiente `AppImage`, ambos com entrada de desktop (.desktop), ícones e metadados de sistema.
* **Instalador One-Liner para Terminal (Closes #124):**
  - Adicionado comando de instalação rápida via terminal na landing page do site (`curl -fsSL https://.../install.sh | bash`) com detecção automática da distribuição e download assistido.
* **Portal Web com Detecção Inteligente de SO (Closes #124, #137):**
  - Componente [DownloadButton.tsx](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/site/src/components/DownloadButton.tsx) reformulado para identificar a plataforma do usuário via `User-Agent`, priorizando `.deb`/`.AppImage` para usuários Linux e `.exe`/`.msi` para Windows, acompanhado de tag `★ Recomendado`.
  - Página `/download` atualizada com matriz comparativa categorizada por sistema operacional e checagem visual de paridade.

---

### 🔄 Atualizações & Distribuição Multiplataforma
* **Fluxo Contextual de Atualização por Sistema Operacional (Closes #123, #131):**
  - O motor de update no [src-tauri/src/lib.rs](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src-tauri/src/lib.rs) agora atua sob a estrutura `InstallUpdateResult`, fornecendo o fluxo correto para cada ambiente:
    - **Windows:** Elevação UAC transparente para instaladores em `Program Files`.
    - **Linux AppImage:** Substituição atômica *in-place* do arquivo executável.
    - **Linux Deb / WSL2:** Download automático do `.deb` para o diretório temporário, com cópia automática do comando `sudo dpkg -i ...` para a Área de Transferência e orientações na tela.
  - Interceptação defensiva no verificador de atualizações ([SettingsModal.tsx](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src/components/SettingsModal.tsx)): usuários Linux não recebem mais mensagens vermelhas de erro quando a release remota ainda não possuir binários empacotados para sua distribuição.

---

### ⚡ Runtimes, Plugins & Interoperabilidade WSL2
* **Paridade de Runtimes e Ambientes Virtuais (.venv) (Closes #122, #129):**
  - O resolvedor de runtimes em [runtimes.rs](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src-tauri/src/runtimes.rs) agora detecta e prioriza ambientes virtuais (`.venv` ou `venv`) na raiz de cada plugin, mapeando `bin/python3` no Linux e `Scripts/python.exe` no Windows.
  - Abstração das pastas de bibliotecas `site-packages` entre Unix e Windows, garantindo que plugins que dependem de pacotes externos funcionem isoladamente em qualquer sistema.
* **Tratamento de Falhas e Health-Check de Plugins na UI (Closes #129):**
  - O [executor.rs](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src-tauri/src/executor.rs) agora monitora o `stderr` imediatamente após o spawn do plugin. Erros de inicialização (falta de bibliotecas GTK/WebKit ou dependências Python) agora exibem o traceback real na interface, eliminando falhas silenciosas.
* **Bridge de Foco e Execução Nativa no WSL2 (Closes #120, #130):**
  - Módulo [wsl.rs](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src-tauri/src/wsl.rs) para detecção de ambiente WSLg e conversão de caminhos absolutos do Windows (`C:\...` para `/mnt/c/...`), permitindo rodar binários PE do Windows diretamente sem passar pelo intermediário instável `cmd.exe /c start`.
  - Tratamento de diretório de trabalho `/mnt/c` para evitar erros com caminhos de rede UNC (`\\wsl.localhost\...`).
  - Implementação de [focus-bridge.ps1](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/scripts/wsl-bridge/focus-bridge.ps1) para trazer janelas executadas no host Windows para o primeiro plano.
  - Sanitização rigorosa de argumentos contra injeção de shell (`^`, `&`, `|`, `%`, `<`, `>`).

---

### 🎨 Interface, UX & Correções Visuais
* **Contraste e Legibilidade de Dropdowns em Tema Escuro (Closes #132):**
  - Resolução do problema crônico no WebKitGTK/Chromium no Linux onde opções `<option>` de seletores suspensos herdavam fundo branco do sistema operacional com texto claro do tema escuro.
  - Padronização explícita de `background-color` e `color` para `.select option`, `.modal__field select option` e estados de foco/seleção em todos os modais.

---

### ♻️ Infraestrutura, Feedback & Performance
* **Migração de Feedback do Supabase para Google Sheets Webhook (Closes #138):**
  - Substituição definitiva da persistência no Supabase por um Webhook HTTP no Google Apps Script integrado ao Google Sheets, eliminando pausas por inatividade do banco de dados e garantindo disponibilidade contínua 24/7.
  - Remoção completa do pacote `@supabase/supabase-js`, resultando em uma redução de até **94%** no bundle do módulo de feedback.
  - Implementação de cliente HTTP nativo em [feedback.ts](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/src/lib/feedback.ts) baseado em `fetch` com `AbortController` (timeout de 10s) e log estruturado de auditoria local.

---

### 🛡️ CI/CD & Quality Gates
* **Matriz de Compilação Multiplataforma (PR #128):**
  - Workflow de release ([release.yml](file:///home/rodrigo/git/toolbox-ecosystem/toolbox/.github/workflows/release.yml)) expandido para compilação simultânea em runners `windows-latest` e `ubuntu-22.04`.
* **Quality Gate de Paridade Estrita (Closes #137):**
  - Inclusão do job `verify-release-parity`, que impede que qualquer release seja publicada caso faltem artefatos de uma das plataformas suportadas.

</details>

## v1.33.6 - 2026-09-09 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.6/Toolbox_1.33.6_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.33.6

#### ♻️ Migração de Feedbacks do Supabase para Webhook do Google Sheets (Desktop & Site) (Closes #138)
- **Disponibilidade Contínua 24/7 sem Suspensão:**
  - Migrada a persistência de feedbacks para um Webhook HTTP no Google Apps Script conectado ao Google Sheets, eliminando em definitivo os erros de conexão e suspensões periódicas do plano gratuito do Supabase.
- **Redução Significativa do Tamanho do Pacote (Bundle Size):**
  - Desinstalada completamente a dependência `@supabase/supabase-js` e seus submódulos do aplicativo Desktop e do Site de Documentação, reduzindo o componente de feedback em até 94% no build de produção.
- **Cliente Nativo com Alta Resiliência:**
  - Implementados os novos módulos `src/lib/feedback.ts` e `site/src/lib/feedback.ts` baseados em `fetch` nativo com `AbortController` (timeout estrito de 10s), detecção de plataforma e auditoria local (`api.logEvent`).
- **Guia Completo de Setup:**
  - Adicionada documentação oficial em `docs/google-sheets-feedback-setup.md` com o código do Google Apps Script (`Code.gs`) suportando criação e atualização de triagem.

</details>

## v1.33.5 - 2026-09-09 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.5/Toolbox_1.33.5_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.33.5

#### 🐛 Paridade Estrita de Instaladores Windows e Linux no Site e CI/CD (Closes #137)
- **Paridade Visual e de Acesso no Site Oficial (`site/src/components/DownloadButton.tsx` & `global.css`):**
  - Implementada exibição balanceada e simultânea para instaladores Windows (`.exe` e `.msi`) e Linux (`.deb` e `.AppImage`).
  - Destaque dinâmico e contextual com tag `★ Recomendado` para o sistema operacional identificado no navegador (`User-Agent`), mantendo o outro sistema visível e acessível a 1 clique no bloco Hero.
  - Exibição de versão sincronizada unificada (`v1.33.x · Windows & Linux sincronizados`).
- **Página de Downloads Dedicada (`site/src/pages/download.astro`):**
  - Reformulada a listagem de releases em colunas segmentadas por plataforma (🪟 Windows e 🐧 Linux) com status de paridade, ícones, tamanhos formatados e agrupamento de arquivos complementares.
  - Adicionadas tags informativas de integridade de distribuição.
- **Quality Gate de Paridade Multiplataforma no CI/CD (`.github/workflows/release.yml`):**
  - Adicionado job `verify-release-parity` que valida automaticamente que toda release pública gerada contém tanto os instaladores de Windows (`.exe`) quanto os pacotes de Linux (`.deb` / `.AppImage`), impedindo publicações assimétricas.

</details>

## v1.33.4 - 2026-09-08 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.4/Toolbox_1.33.4_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.33.4

#### 🐛 Correção de Contraste e Visibilidade em Dropdowns e Selects (Closes #132)
- **Padronização de Contraste de Opções (`select option`):**
  - Adicionadas regras CSS explícitas de fundo e cor para elementos `<option>` tanto no tema escuro (`background-color: var(--bg-elev-2, #1d2024)` e `color: var(--fg, #e2e2e9)`) quanto no tema claro (`background-color: var(--bg-elev-1, #ffffff)` e `color: var(--fg, #1a1c20)`).
  - Elimina o problema de ilegibilidade no Linux/WebKit/Chromium e navegadores modernos onde o menu suspenso nativo mantinha fundo branco padrão do sistema operacional com texto claro herdado do tema escuro.
- **Estilização Consistente de Componentes e Modais:**
  - Padronizadas as classes de formulário em `FeedbackModal.tsx` com `className="select modal__field-select"`.
  - Definidas regras dedicadas para seletores globais `select option`, `.select option` e `.modal__field select option`, além de contraste aprimorado para `:checked` e `:hover`.

</details>

## v1.33.3 - 2026-09-08 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.3/Toolbox_1.33.3_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.33.3

#### 🐛 Tratamento de Plataforma Linux no Verificador de Atualizações (Closes #131)
- **Interceptação Amigável de Plataforma Ausente no Tauri Updater:**
  - O comando `check_update` (`lib.rs`) agora intercepta de forma defensiva quando o manifesto remoto `latest.json` não contém a chave `linux-x86_64` (plataformas restritas a Windows), registrando log informativo em vez de erro de aplicação.
  - O backend retorna `available: false` com mensagem orientativa em `body` indicando a versão atual e o canal de releases para pacotes `.deb` ou `AppImage`.
- **Experiência de Usuário Aprimorada no Modal de Configurações (`SettingsModal.tsx`):**
  - O botão *Verificar* agora exibe toast informativo orientando o usuário sobre o status da versão no Linux em vez de disparar uma notificação de erro vermelha com a mensagem técnica interna do plugin.

</details>

## v1.33.2 - 2026-09-08 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.2/Toolbox_1.33.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>


### Toolbox v1.33.2

#### 🐛 Correção de Invocação de Executáveis Windows e Sanitização no WSL (Closes #130)
- **Execução Direta de Binários PE Windows no WSL:**
  - Aplicativos cadastrados com caminhos absolutos do Windows (`C:\...`) agora têm seus caminhos convertidos para pontos de montagem (`/mnt/c/...`) e são executados diretamente pelo subsistema WSLInterop sem passar pelo intermediário `cmd.exe /c start`.
  - Elimina em definitivo o erro *"O Windows não pode localizar '\\'"* que ocorria devido à quebra de aspas escapadas no WSL.
- **Tratamento de Scripts (.bat, .cmd, .ps1), Consoles e Caminhos UNC:**
  - Invocação via `cmd.exe` agora define explicitamente o diretório de trabalho em `/mnt/c`, evitando erros de diretório de trabalho UNC (`\\wsl.localhost\...`).
  - Argumentos são passados em tokens isolados ao invés de strings concatenadas.
  - Reconhecimento de caminhos de rede UNC (`\\servidor\compartilhamento\...`) em `wsl.rs`.
- **Sanitização de Argumentos (Segurança):**
  - Implementada a função `sanitize_cmd_arg` em `wsl.rs` que neutraliza metacaracteres de controle de shell (`^`, `&`, `|`, `%`, `<`, `>`) ao invocar interpretadores de linha de comando do Windows.

</details>

## v1.33.1 - 2026-09-08 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.1/Toolbox_1.33.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>


### Toolbox v1.33.1

#### 🐛 Correções em Runtimes e Plugins (Closes #129)
- **Suporte a Ambiente Virtual (venv) Dedicado por Plugin:**
  - O resolvedor de runtimes (`runtimes.rs`) agora detecta e prioriza interpretadores em `.venv` e `venv` na raiz do plugin (`bin/python3` / `bin/python` no Linux e `Scripts/python.exe` no Windows).
  - Garante isolamento de bibliotecas (`pywebview`, `requests`, etc.) por plugin, eliminando conflitos de dependências.
- **Feedback Imediato de Falhas de Inicialização na UI (`executor.rs`):**
  - Implementado health-check de processo após o spawn que captura `stderr` inicial.
  - Erros fatais (como `ModuleNotFoundError`, falhas de importação ou falta de bibliotecas gráficas GTK/WebKit) não são mais mascarados como sucesso: a UI agora recebe o traceback exato do Python no erro com orientações de troubleshooting.

</details>

## v1.33.0 - 2026-09-03 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.33.0/Toolbox_1.33.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>


### Toolbox v1.33.0

#### 🚀 Funcionalidades & Empacotamento Linux (Closes #122)
- **Suporte ao Empacotamento Linux (`.deb` / `AppImage`):**
  - Habilitados os alvos `"deb"` e `"appimage"` no `tauri.conf.json` com dependências de sistema (`libwebkit2gtk`, `libgtk-3`, `libappindicator3`).
  - Metadados semânticos e desktop entry configurados para distribuições Linux e WSL2 (WSLg).
- **Paridade Multiplataforma de Runtimes para Plugins:**
  - O resolvedor de runtimes (`runtimes.rs`) agora detecta automaticamente estruturas de runtime isolado tanto no Windows (`python.exe`) quanto no Linux (`bin/python3`, `bin/python`, `python3`).
  - O orquestrador de plugins (`executor.rs` e `protocol.rs`) abstrai as árvores de `site-packages` para Windows (`Lib/site-packages`) e Linux (`lib/python*/site-packages`), garantindo que plugins executem sem necessidade de instalações adicionais no sistema operacional.
- **Documentação de Setup Atualizada:**
  - Guia `docs/setup.md` expandido com pré-requisitos de compilação para Debian/Ubuntu/WSL2.

#### 🔄 Fluxo Contextual de Atualização por Sistema Operacional (Closes #123)
- **Inteligência de Ambiente no Updater (`lib.rs` & `api.ts`):**
  - O comando `install_update` agora retorna um payload estruturado `InstallUpdateResult` diferenciando Windows, Linux AppImage e Linux Deb/WSL2.
  - No Windows, mantém a elevação UAC para atualização do instalador em `Program Files`.
  - No Linux via AppImage, aplica a atualização in-place automaticamente.
  - No Linux via `.deb` ou WSL2, faz download do pacote `.deb` para pasta temporária e fornece o comando pronto (`sudo dpkg -i ...`) com cópia automática para a Área de Transferência.
- **Feedback Visual Aprimorado no Frontend (`App.tsx`):**
#### 🌐 Portal Web & Downloads Linux (Closes #124)
- **Detecção de Plataforma no Botão de Download (`DownloadButton.tsx`):**
  - Usuários acessando via Linux veem como ação principal o download do pacote `.deb` e links alternativos para `.AppImage` e `.exe`.
  - Usuários em Windows continuam com o instalador `.exe` priorizado e opções para `.msi`.
- **Snippet de Terminal One-Liner (`InstallTerminal.tsx` & `install.sh`):**
  - Adicionado componente interativo de terminal na landing page permitindo copiar com 1 clique o comando de instalação para Linux/WSL2 (`curl -fsSL ... | bash`).
  - Disponibilizado o script `install.sh` na pasta pública do portal.
- **Categorização Visual na Página de Downloads (`download.astro`):**
  - Badges semânticos por sistema operacional para cada artefato de release (Linux DEB, Linux AppImage, Windows Setup, Windows MSI).

</details>

## v1.32.5 - 2026-09-02 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.5/Toolbox_1.32.5_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.32.5

#### 🐛 Correções & Melhorias no Portal
- **Resolução de SSR na página `/download`:** Eliminada a falha de loopback de rede (`fetch failed`) no Server-Side Rendering em ambiente Vercel/serverless ao substituir a requisição HTTP interna pela importação e invocação direta da função `fetchAllReleases(30)`.
- **Estabilidade na Exibição de Releases:** O portal agora renderiza a listagem completa de versões e instaladores de forma nativa e resiliente sem intermitência de rede.

</details>

## v1.32.4 - 2026-09-02 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.4/Toolbox_1.32.4_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Toolbox v1.22.4
- **docs:** Atualiza e expande o catálogo oficial do site com páginas dedicadas para os plugins `safe`, `markdown-viewer`, `novo-ticket` e `logon-aws`.
- **docs:** Moderniza os guias de desenvolvimento de plugins com o template oficial `pywebview` e tokens Material Design 3.
- **docs:** Atualiza a documentação de arquitetura destacando o Marketplace integrado e a persistência no SQLite Central (`%APPDATA%\com.toolbox.desktop\toolbox.db`).
- **fix:** Corrige fallbacks de repositório e links de download do GitHub no portal estático.

</details>

## v1.32.3 - 2026-08-28 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.3/Toolbox_1.32.3_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🐛 Correções de Bugs (Bug Fixes)
- **Correção de Renderização no Modal de Configurações (#113):**
  - Corrigida a ordem e posicionamento dos hooks do React no `SettingsModal`, eliminando o erro fatal `Minified React error #310` (*"Rendered more hooks than during the previous render."*).
  - Garante abertura fluida e estável da tela de configurações em todas as transições de abas e estados.

</details>

## v1.32.2 - 2026-08-28 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.2/Toolbox_1.32.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### ⚙️ Infraestrutura & CI/CD
- **Atualização para Runtime Node.js 24 no GitHub Actions (#111):**
  - Atualizada a versão do Node.js para `24` no workflow de compilação e publicação de release (`.github/workflows/release.yml`).
  - Eliminados os avisos de depreciação do Node.js 20 nos runners do GitHub Actions, garantindo estabilidade e compatibilidade futura nos pipelines automatizados.

</details>

## v1.32.1 - 2026-08-28 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.1/Toolbox_1.32.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🐛 Correções & Interface (UI/UX)
- **Correção de Sobreposição dos Botões nas Configurações (#107):**
  - Corrigida a colisão visual e travamento de largura nos botões da seção *Backup & Sincronização Automática* (`Abrir Pasta`, `Fazer Backup`, `Restaurar`), que herdavam indevidamente dimensões fixas de 36px.
  - Implementada a classe semântica `.settings__btn-action` com dimensionamento dinâmico, espaçamento padronizado (`gap: 8px`), suporte a quebra responsiva de linha (`flex-wrap`) e estados visuais aprimorados em todas as seções de ações do modal de Configurações (*Pastas*, *Comandos do Sistema*, *Backup* e *Feedback*).

</details>

## v1.32.0 - 2026-08-28 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.32.0/Toolbox_1.32.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### ⚡ Melhorias de Performance & Arquitetura
- **Persistência de Comandos do Sistema no SQLite Central (#105):** Criada a tabela `system_commands_cache` no `toolbox.db` para armazenamento permanente e leitura instantânea (< 1ms) de comandos e utilitários do sistema operacional, eliminando a varredura pesada de disco no startup.
- **Indexação Nativa Ultrarrápida do Windows (#105):** Substituição da leitura bruta de diretórios no `System32`/`SysWOW64`/`PATH` pela consulta direta a fontes nativas:
  - Registro do Windows (`App Paths` em `HKLM` e `HKCU` via `winreg`);
  - Atalhos do Menu Iniciar (`.lnk` em Programas);
  - Aliases de execução do WindowsApps;
  - Catálogo embutido de ferramentas administrativas e consoles essenciais (`services.msc`, `regedit`, `taskmgr`, `wt`, etc.).
- **Inicialização Assíncrona & Não Bloqueante (#105):** O scan inicial roda em background thread sem travar o carregamento da interface ou o canal IPC do Tauri, prevenindo telas brancas e quedas de hooks de atalhos globais (`Ctrl + Space`).

### ⚙️ Interface & Configurações
- **Reindexação Sob Demanda (#105):** Adicionado botão **"Reindexar Comandos"** na aba de Configurações, com indicador de progresso (spinner) e notificação toast com o total de comandos indexados.

</details>

## v1.31.0 - 2026-08-28 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.31.0/Toolbox_1.31.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## O que há de novo na v1.31.0

### 🚀 Novas Funcionalidades
- **Descoberta Dinâmica de Comandos do PATH:** Agora o Toolbox pesquisa e executa utilitários do sistema operacional, consoles MMC (`services.msc`, `compmgmt.msc`), itens do painel de controle (`sysdm.cpl`) e App Execution Aliases (`wt.exe` / Windows Terminal) mesmo que não estejam previamente cadastrados na lista de comandos.
- **Atalho de Elevação UAC (Executar como Administrador):** Pressione `Ctrl + Shift + Enter` ou `Ctrl + Enter` em qualquer comando para executá-lo imediatamente com privilégios elevados.
- **Tratamento Gracioso de Cancelamento do UAC:** Se o prompt de elevação for recusado ou cancelado, o aplicativo exibe uma mensagem informativa sem disparar falhas ou travar.
- **Precedência Inteligente de Busca:** Seus comandos cadastrados e favoritos continuam com prioridade máxima nos resultados de busca.
- **Barra de Action Hints:** Rodapé visual com atalhos de navegação e execução rápida.
- **Controle em Configurações:** Opção dedicada no modal de Configurações para ativar ou desativar a descoberta automática de comandos do sistema a qualquer momento.

</details>

## v1.30.0 - 2026-08-27 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.30.0/Toolbox_1.30.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 📝 Rotação Diária de Logs & Retenção de 7 Dias (#98)
- **Nomenclatura Diária Padronizada:** Os logs do aplicativo passam a ser gerados no formato `toolbox-DD-MM-YYYY.log` (ex: `toolbox-27-08-2026.log`), facilitando a rastreabilidade por data.
- **Rotação Contínua e Automática:** O sistema detecta a transição de dias em tempo real e redireciona os registros para o arquivo do novo dia sem necessidade de reiniciar a aplicação.
- **Política de Retenção e Expurgos (7 Dias):** Rotina de limpeza automática executada na inicialização e na virada do dia, excluindo logs que completarem 1 semana (7 dias) de existência.
- **Testes Automatizados:** 44 testes unitários em Rust e build do frontend TypeScript executados com 100% de aprovação.

### 🔗 Issues & PRs Relacionados
- Closes #98
- PR: #101

</details>

## v1.29.0 - 2026-08-27 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.29.0/Toolbox_1.29.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🗄️ Auto-Migração Transparente & Persistência Relacional SQLite (#97)
- **Auto-Migração no Startup:** O Toolbox agora migra automaticamente no primeiro startup os dados de `commands.json`, `data/history.json` e `theme.txt` para o banco de dados `toolbox.db` (SQLite) em uma transação atômica e segura.
- **Backup de Segurança Automático:** O arquivo `commands.json` legado é preservado como cópia de backup `commands.json.migrated.bak`, garantindo risco zero de perda de dados.
- **Refatoração dos Handlers IPC:** Handlers do Tauri (`commands_store`, `history`, `paths`, `executor`) agora lêem e persistem diretamente no SQLite via `DatabaseManager`, mantendo shadow backup resiliente em segundo plano.
- **Interoperabilidade Preservada:** Os recursos de *Exportar Comandos* e *Importar Comandos* continuam aceitando e gerando JSON no formato amigável do Toolbox.
- **Testes Automatizados:** 41 testes unitários em Rust e build completo do frontend TypeScript validados com 100% de sucesso.

### 🔗 Issues & PRs Relacionados
- Closes #97
- PR: #100

</details>

## v1.27.2 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.27.2/Toolbox_1.27.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.28.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.28.0/Toolbox_1.28.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🎨 Design System & Espaçamento Material Design 3 (#94)
- **Escala Oficial de Espaçamento M3:** Formalização dos tokens semânticos baseados no Grid de 4px / 8px (`--md-sys-spacing-none` até `--md-sys-spacing-xxxxl`) em `tokens.json` e folhas de estilo globais.
- **Utilitários no Tailwind CSS:** Integração de classes utilitárias de espaçamento (`m3-none`, `m3-xs`, `m3-sm`, `m3-md`, `m3-lg`, `m3-xl`, `m3-xxl`, `m3-xxxl`, `m3-xxxxl`) para simplificar o alinhamento de paddings, margins e gaps nos componentes.
- **Governança e Sincronização:** Sincronização automatizada de variáveis CSS com templates web e suíte de testes unitários dedicada no ecossistema.

### 🔗 Issues & PRs Relacionados
- Closes #94
- PR: #95

</details>

</details>

## v1.27.1 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.27.1/Toolbox_1.27.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🐛 Correções no Editor de Comandos & Seleção de Ícones
- **Persistência de Ícones Personalizados:** Corrigida a perda de estado e reversão para o modo Emoji/Texto ao selecionar imagens locais no editor de comandos.
- **Estabilização de Lifecycle do Modal:** Adicionada chave de ciclo de vida (`key`) e controle refinado de abertura no `AddCommandModal`, prevenindo resets de formulário disparados por perda/ganho de foco durante a abertura de diálogos nativos do sistema operacional.
- **Proteção de Auto-detecção:** Os efeitos de auto-busca de favicon e extração de ícone executável agora respeitam seleções manuais e personalizadas do usuário.

</details>

## v1.27.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.27.0/Toolbox_1.27.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🎨 Customização de Ícones & Comandos
- **Importação de Ícones Locais:** Agora você pode personalizar qualquer comando (links, aplicativos, scripts, snippets e plugins) importando suas próprias imagens (`.png`, `.ico`, `.svg`, `.jpg`, `.webp`).
- **Persistência Segura e Resiliente:** Os arquivos de ícones importados são armazenados internamente na pasta do Toolbox, evitando que o ícone quebre se o arquivo de origem for movido ou excluído.
- **Seletor Universal de Ícones:** Alterne facilmente entre emojis/texto, a biblioteca completa de ícones Lucide ou arquivos de imagem do seu computador diretamente no modal de criação e edição.

</details>

## v1.26.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.26.0/Toolbox_1.26.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🛡️ Segurança & Resiliência de Dados
- **Backup & Sincronização Automática de Comandos:** Todos os seus comandos agora contam com shadow backup automático salvo fora do AppData (priorizando pastas sincronizadas como o OneDrive e Documentos), protegendo suas configurações contra limpezas de temporários ou reinstalações do Windows.
- **Snapshot de Segurança Pré-Atualização:** Antes de atualizar para uma nova versão, o Toolbox grava um snapshot de segurança dos seus dados.
- **Restauração Inteligente em 1 Clique:** Detecção automática de backups existentes ao iniciar com uma base limpa e novo painel de controle de backup na tela de Configurações.

</details>

## v1.25.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.25.0/Toolbox_1.25.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🚀 Novidades & Funcionalidades
- **Snippets e Quick Copy:** Cadastre comandos personalizados com textos, caminhos ou trechos de código frequentes para copiar instantaneamente para a Área de Transferência com um clique ou pressionando `Enter` na busca.
- **Aba Snippets:** Nova aba dedicada na navegação principal (ao lado de Apps) para organizar, filtrar e gerenciar seus trechos de texto.
- **Busca Aprimorada:** O buscador rápido agora também localiza snippets pelo conteúdo e observações.

</details>

## v1.24.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.24.0/Toolbox_1.24.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🚀 Novidades & Funcionalidades
- **Scripts Inline:** Agora é possível cadastrar e rodar pequenos scripts e automações diretamente pelo Toolbox sem a necessidade de criar arquivos avulsos no disco.
- **Suporte a PowerShell e Batch:** Escolha entre PowerShell (.ps1) e Batch (.bat) com editor integrado e limite de segurança de até 150 linhas.
- **Elevação de Privilégios (UAC):** Opção para executar os scripts cadastrados no modo Administrador.

</details>

## v1.23.0 - 2026-08-26 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.23.0/Toolbox_1.23.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## 🚀 Toolbox Desktop v1.23.0

### ✨ Novidades e Recursos (Features)
- **Execução Nativa de Scripts PowerShell e Batch:**
  - Suporte ao cadastro e disparo direto de scripts PowerShell (`.ps1`) e arquivos de lote (`.bat`, `.cmd`) na aba de Aplicativos.
  - Execução segura e transparente invocando `powershell.exe` (com `-NoProfile` e `Bypass`) e `cmd.exe` (`/c`).
  - Suporte a argumentos extras e opção de elevação de privilégios como Administrador (UAC) para scripts.
  - Identificação visual e ícones dedicados de Terminal para scripts na listagem de comandos.

### 🔗 Issues & PRs Relacionados
- Closes #81
- PR: #83

</details>

## v1.22.3 - 2026-08-25 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.22.3/Toolbox_1.22.3_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🐛 Padronização da Execução de Plugins em Janelas Independentes (#78, #79)

- **Abertura Dedicada de Plugins (#78):** Removida a interceptação interna legada que forçava a execução dos comandos `converter-data`, `stract-json`, `gerador-marcacoes` e `gerador-afd` em modais React. Agora todos os plugins executam em suas janelas externas e isoladas (pywebview).
- **Limpeza de Código e Otimização do Bundle:** Removidos componentes modais duplicados e estados não utilizados, simplificando a árvore de renderização do `App.tsx` e reduzindo o peso do bundle frontend.
- **Histórico & Atalhos:** Preservado o registro no histórico de comandos e o fluxo de teclado/navegação sem interceptações espúrias.

---

### 🛡️ Testes & Governança
- **Compilação Frontend / TypeScript:** `npm run build` e compilação de tokens Material Design 3 validados sem erros.

</details>

## v1.22.2 - 2026-08-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.22.2/Toolbox_1.22.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 💬 Estabilização do Feedback, React Portal & Logs Estruturados (#73, #75, #76)

- **Renderização via React Portal (#73, #74):** Teletransporte do `FeedbackModal` diretamente para o `document.body` com controle de ciclo de vida seguro para SSR (`mounted`). Isso elimina o corte visual superior na tela causado pelo `backdrop-filter` do cabeçalho, garantindo centralização perfeita tanto no Portal Web (`toolbox-nine-phi.vercel.app`) quanto no Aplicativo Desktop.
- **Fallbacks Nativos do Supabase (#75):** Injeção de configurações padrão para a chave pública anônima no cliente TypeScript, assegurando funcionamento instantâneo e envio de feedbacks sem depender de variáveis manuais em runtime.
- **Logs Estruturados no `toolbox.log` (#76, #77):** Novo comando Tauri `log_event` em Rust para registro detalhado de todas as etapas de envio de feedbacks (início, validações, medição de latência em milissegundos e respostas do Supabase) no arquivo nativo `logs/toolbox.log`.

---

### 🛡️ Testes & Governança
- **Compilação Rust:** `cargo check` aprovado com 100% de sucesso.
- **Compilação TypeScript / Frontend:** `npm run build` do Desktop e da documentação Astro validados sem erros.

</details>

## v1.22.1 - 2026-08-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.22.1/Toolbox_1.22.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

- Melhorias gerais e correções de desempenho.

</details>

## v1.22.0 - 2026-08-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.22.0/Toolbox_1.22.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 💬 Sistema Unificado de Feedback com Supabase (#65, #66, #67)
- **Modal de Feedback no App Desktop (#67):** Adicionado modal nativo com Design Tokens Material 3, detecção automática da versão em execução (`app_version`), botão de atalho rápido no cabeçalho e opção dedicada na aba de Configurações.
- **Feedback no Portal Web (#66):** Integrado componente React no portal de documentação (`toolbox-nine-phi.vercel.app`) com atalhos no cabeçalho e rodapé.
- **Proteção Anti-Spam & Validações:** Suporte a campo Honeypot invisível contra robôs, contador de caracteres em tempo real (10 a 5.000 caracteres) e suporte ao fechamento com a tecla ESC.
- **Infraestrutura Supabase & RLS (#65):** Migration SQL oficial com políticas de Row Level Security (RLS) que garantem inserções anônimas protegidas sem exposição de leitura ou edição pública.

### 🛡️ Testes & Qualidade
- 30 testes unitários em Rust e builds de produção do Desktop e da documentação Astro 100% aprovados.

</details>


## v1.21.2 - 2026-08-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.21.2/Toolbox_1.21.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox — v1.21.2 (2026-08-24)
<details>
<summary>Ver detalhes da versão</summary>

### 🐛 Correção de Empacotamento de Recursos (#62)
- **Runtime Completo Embutido:** Ajustado o pattern de empacotamento do Tauri para inclusão recursiva profunda (`resources/runtime/**/*`), garantindo que todos os binários do Python e dependências essenciais (`pywebview`, `boto3`, `requests`) sejam incluídos no instalador `.exe` e `.msi`.
- **Instalador Autônomo:** Garantida a execução de plugins em qualquer ambiente Windows sem necessidade de pré-instalação manual do Python.

### 🛡️ Testes & Qualidade
- 30 testes unitários em Rust e compilação de frontend 100% aprovados.

</details>

</details>

## v1.21.1 - 2026-08-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.21.1/Toolbox_1.21.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox — v1.21.1 (2026-08-21)
<details>
<summary>Ver detalhes da versão</summary>

### ⚙️ Automação de Build & Runtime Embutido (#60)
- **Instalador Autossuficiente:** O processo de build agora baixa, configura e embute automaticamente a distribuição oficial do **Python 3.12** e as dependências essenciais (`pywebview`, `boto3`, `requests`).
- **Execução Sem Pré-requisitos:** Computadores sem Python instalado no Windows agora conseguem executar plugins Python e Webview diretamente após a instalação do Toolbox.
- **Preparação Automática (`npm run prepare:runtime`):** Rotina integrada no fluxo de compilação do instalador Tauri.

### 🛡️ Testes & Governança
- 30 testes unitários em Rust e compilação de frontend 100% aprovados.

</details>

</details>

## v1.21.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.21.0/Toolbox_1.21.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox — v1.21.0 (2026-08-21)
<details>
<summary>Ver detalhes da versão</summary>

### 🚀 Novas Funcionalidades
- **Suporte a Python Embutido (#58):** O Toolbox agora suporta execução de plugins através de uma distribuição integrada de Python (Embedded Runtime), permitindo funcionamento imediato e isolado sem requerer instalação prévia do Python no Windows.
- **Resolução em Cascata de Runtimes:** Busca automática priorizando o runtime embutido com fallback transparente para o Python do sistema operacional.
- **Painel de Runtimes nas Configurações:** Nova seção visual nas Configurações exibindo o status, versão e origem do interpretador ativo (Embutido ou Sistema).

### 🛡️ Testes & Estabilidade
- Atualizada a suíte de testes unitários para cobrir os fluxos de resolução e isolamento de ambiente (`30 testes aprovados`).

</details>

</details>

## v1.20.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.20.0/Toolbox_1.20.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Toolbox — v1.20.0 (2026-08-21)
<details>
<summary>Ver detalhes da versão</summary>

### 🚀 Novas Funcionalidades
- **Detecção de Runtimes no Marketplace (#56):** O Toolbox agora verifica silenciosamente se o interpretador Python está disponível na máquina ao navegar pelo catálogo de plugins.
- **Avisos de Pré-Requisitos e Ações Rápidas:** Plugins dependentes de Python exibem uma badge de advertência e um banner orientativo com link direto de download oficial (`python.org`) e botão para copiar o comando de instalação via `winget`.
- **Mensagens Amigáveis no Executor:** Em caso de tentativa de execução de um plugin sem o interpretador configurado, o aplicativo orienta o usuário de forma clara sobre como resolver a dependência.

### 🛡️ Testes & Estabilidade
- Adicionados testes automatizados para verificação e consulta de runtimes do sistema no backend Rust (`30 testes aprovados`).

</details>

</details>

## v1.19.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.19.0/Toolbox_1.19.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.19.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.19.0/Toolbox_1.19.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🚀 Marketplace & Resiliência de Download (#54)
- **Retry Inteligente com Backoff Exponencial:** O instalador e atualizador de plugins agora realiza até 3 tentativas automáticas com intervalos progressivos (2s, 4s, 6s) ao encontrar instabilidades de rede ou respostas HTTP transitórias.
- **Tratamento de Propagação de Release:** Eliminação de falhas prematuras (HTTP 404) quando um plugin recém-publicado ainda está sendo indexado na CDN do GitHub.
- **Mensagens Contextuais e Orientativas:** Se o arquivo de release ainda estiver em processamento após as tentativas, o usuário recebe uma notificação clara e amigável orientando a aguardar 1 a 2 minutos para a propagação da CDN.

### 🛡️ Estabilidade & Qualidade
- Tratamento aprimorado de timeouts e integridade na camada HTTP do backend Tauri.
- 100% da suíte de testes de integração e validação do Marketplace aprovada.

</details>

</details>

## v1.18.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.18.0/Toolbox_1.18.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.18.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.18.0/Toolbox_1.18.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🚀 Novas Funcionalidades & Auto-Updater
- **Botão Verificar Atualização (#51):** Adicionado botão interativo de checagem manual sob demanda na seção *Atualizações do Sistema* da tela de Configurações (`SettingsModal`).
- **Feedback em Tempo Real:** Indicador de carregamento animado com spinner (`Verificando...`), exibição do timestamp da última consulta bem-sucedida e notificações toast contextuais.
- **Acionamento Imediato:** Quando uma nova versão for detectada, a interface atualiza dinamicamente o card com a versão encontrada e habilita o botão "Atualizar agora".

### ⚡ Backend Tauri (Rust)
- **Comando `check_update`:** Endpoint IPC serializável nativo que consulta o manifesto de atualização e emite eventos `update-available`.

### 🎨 Design System & UX
- Novos estilos e micro-animações para botões de verificação e linhas de atualização alinhados ao Material Design 3.

</details>

</details>

## v1.17.1 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.17.1/Toolbox_1.17.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🎨 Design System & Material Design 3
- Sincronização automática de Design Tokens M3 (`tokens.json` ➔ `theme.css` / `index.ts`).
- Suporte aprimorado para temas Claro e Escuro com paletas harmônicas e contraste acessível (WCAG AA).
- Padronização de componentes visuais, elevações e tipografia responsiva.

### 🚀 Novas Funcionalidades & Auto-Updater
- Reativação completa do manifesto de atualização contínua (`latest.json`) no pipeline de empacotamento Tauri.
- Compatibilidade total do notificador de novas versões para usuários em builds anteriores.
- Integração nativa com novos plugins corporativos do catálogo (ex: *Logon AWS & Port Forwarding*).

### 🐛 Correções & Estabilidade
- Resiliência na compilação do instalador desktop em múltiplos ambientes com tratamento inteligente de chaves de assinatura.
- Otimização no carregamento de ícones e fontes offline para inicialização ultra-rápida.
- Validação automática de Quality Gates pré-release para garantia de integridade SemVer.

</details>

## v1.17.0 - 2026-08-21 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.17.0/Toolbox_1.17.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🎨 Design System & Material Design 3
- Sincronização automática de Design Tokens M3 (`tokens.json` ➔ `theme.css` / `index.ts`).
- Suporte aprimorado para temas Claro e Escuro com paletas harmônicas e contraste acessível (WCAG AA).
- Padronização de componentes visuais, elevações e tipografia responsiva.

### 🚀 Novas Funcionalidades & Auto-Updater
- Reativação completa do manifesto de atualização contínua (`latest.json`) no pipeline de empacotamento Tauri.
- Compatibilidade total do notificador de novas versões para usuários em builds anteriores.
- Integração nativa com novos plugins corporativos do catálogo (ex: *Logon AWS & Port Forwarding*).

### 🐛 Correções & Estabilidade
- Resiliência na compilação do instalador desktop em múltiplos ambientes com tratamento inteligente de chaves de assinatura.
- Otimização no carregamento de ícones e fontes offline para inicialização ultra-rápida.
- Validação automática de Quality Gates pré-release para garantia de integridade SemVer.

</details>

## v1.17.00 - 2026-08-20 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.17.00/Toolbox_1.17.00_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### 🎨 Design System & Material Design 3
- Adoção de novos componentes visuais e superfícies tonais M3.
- Suporte aprimorado a temas Claro e Escuro com transição suave.

### 📦 Design Tokens & Temas
- Atualização e sincronização dos tokens de cores, formas e tipografia.
- Exportação automatizada de variáveis CSS e presets de estilização.

### 🚀 Novas Funcionalidades & Automações
- Novas opções e fluxos de trabalho adicionados aos módulos do ecossistema.

### 🐛 Correções & Ajustes
- Correções de bugs, tratamento de exceções e melhorias de estabilidade.

### ♿ Acessibilidade (WCAG AA)
- Conformidade estrita de contraste de cores (mínimo 4.5:1 / 3.0:1) em todas as interfaces.

</details>

## v1.16.11 - 2026-08-19 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.11/Toolbox_1.16.11_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

### Adicionado
- **Marketplace de Plugins**: Botão "Atualizar todos" exibido dinamicamente na barra de filtros e no rodapé do modal quando há plugins com nova versão disponível.
- **Atualização em Lote Progressiva**: Execução sequencial resiliente com indicadores visuais de carregamento e feedback consolidado via toast ao término.

### Corrigido
- **Fluxo de Atualização de Plugins**: O modal de criação de atalho/comando (`InstallPluginModal`) agora é suprimido durante atualizações (individuais ou em lote), preservando os comandos e configurações pré-existentes.

</details>

## v1.16.10 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.10/Toolbox_1.16.10_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Documentação Didática e Passo a Passo dos Plugins
- **Guias Amigáveis de Usuário**: Reformulação de toda a documentação dos 10 plugins do catálogo no site do Toolbox com instruções claras passo a passo ("no campo X, preencha Y; clique em Z").
- **Exemplos Práticos e Dicas**: Inclusão de cenários reais de uso, explicações visuais de cada funcionalidade e alertas para prevenção de erros comuns no dia a dia.

</details>

## v1.16.9 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.9/Toolbox_1.16.9_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.16.9 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.9/Toolbox_1.16.9_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Herança Automática de Ícones Oficiais de Plugins
- **Preservação de Ícones no Marketplace**: Ao instalar novos plugins, o comando criado herda e persiste automaticamente o ícone oficial Lucide do manifesto do plugin.
- **Detecção Automática no Cadastro de Comandos**: Ao selecionar ou apontar a pasta de um plugin no `AddCommandModal`, o ícone oficial é pré-carregado no seletor de ícones.
- **Fallback Inteligente na Lista de Comandos**: Na listagem principal (`CommandItem`), comandos do tipo `plugin` sem ícone explícito consultam os metadados dos plugins instalados para exibir o ícone Lucide oficial correspondente antes de recorrer ao fallback `🧩`.

</details>

</details>

## v1.16.8 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.8/Toolbox_1.16.8_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.16.8 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.8/Toolbox_1.16.8_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Sincronização de Tema com Plugins Externos
- **Injeção de Tema Ativo no Runtime**: O executor de plugins agora propaga a variável de ambiente `TOOLBOX_THEME` e o argumento de linha de comando `--theme <light|dark>` ao iniciar processos de plugins Python e baseados em protocolo.
- **Integração com Design System**: Permite que plugins gráficos (Tkinter) abram dinamicamente com o tema claro ou escuro configurado no Toolbox.

</details>

</details>

## v1.16.7 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.7/Toolbox_1.16.7_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## v1.16.7 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.7/Toolbox_1.16.7_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Instalação de Atualização com Elevação de Administrador (UAC)
- **Elevação Automática no Windows**: O processo de atualização agora baixa o instalador e o executa explicitamente com privilégios de Administrador (`runas` / UAC), permitindo atualizar a instalação em `Program Files` sem falhas de permissão.
- **Encerramento Gracioso**: Após o início do instalador elevado, o Toolbox se encerra automaticamente para liberar os binários em uso e evitar conflitos de bloqueio de arquivo.
- **Tratamento de Cancelamento**: Mensagem clara de retorno caso o usuário recuse o diálogo de confirmação do UAC.

</details>

</details>

## v1.16.7 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.7/Toolbox_1.16.7_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Padronização de Ícones dos Cards do Marketplace com Lucide
    - **Renderização Dinâmica de Ícones**: Substituição do mapeamento estático de emojis por resolução dinâmica de componentes vetoriais `lucide-react` para os cards de plugins no Marketplace.
    - **Fallbacks Resilientes**: Suporte completo para ícones vetoriais Lucide, favicons/imagens (`data:` / `http`) e fallback seguro para o ícone padrão `Puzzle`.
    - **Harmonização Visual do Modal**: Substituição dos caracteres/emojis no cabeçalho e botão de atualização por componentes vetoriais (`ShoppingBag`, `RotateCw`, `X`) com animação contínua de rotação durante requisições de
  recarregamento do catálogo.
    - **Aprimoramento de Contraste e Tokens CSS**: Estilização do container de ícones dos cards (`.marketplace__item-icon`) com cores semânticas (`var(--accent)`, `var(--border)`, `var(--bg)`), garantindo alto contraste no tema
  escuro e claro.
  ──────

</details>

## v1.16.6 - 2026-08-18 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.6/Toolbox_1.16.6_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Harmonização Visual do Cabeçalho e Alternância de Tema
- **Ícones Vetoriais Padronizados**: Substituição dos botões com caracteres e emojis (`☀️`/`🌙`, `+`, `🛒`, `⚙`, `✦`, `✕`) por ícones vetoriais monocromáticos da biblioteca `lucide-react` (`Sun`, `Moon`, `Plus`, `ShoppingBag`, `Settings`, `History`, `X`).
- **Coerência Contextual de Grupo**: Unificação da barra de ações do cabeçalho (`.app__header-actions`) com alinhamento pixel-perfect, dimensões e espessura de traço consistentes.
- **Herança de Cores e Estados Ativos**: Ícones adaptados automaticamente para herdar `currentColor`, tokens semânticos de tema (`var(--fg)`, `var(--accent)`) e suporte ao estado ativo destacado para o painel de Histórico.

</details>

## v1.16.5 - 2026-08-17 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.5/Toolbox_1.16.5_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Marketplace Resiliente & Tolerância a Falhas
- **Validação de Status HTTP**: Prevenção do erro `Catálogo inválido: expected value at line 2 column 1` ao validar respostas HTTP 2xx e descartar páginas de erro (como 503 `Backend.max_conn reached`, 429 ou HTML).
- **Retentativa Automática**: Adicionada retentativa automática com timeout de 6s para lidar com oscilações temporárias de rede.
- **Cache Local Persistente em Disco**: O catálogo obtido com sucesso agora é gravado em `catalog_cache.json` no diretório de dados, permitindo acesso instantâneo e offline.
- **Catálogo Embutido de Contingência**: Disponibilizado catálogo embutido de fallback para garantir funcionamento mesmo em ambientes sem conectividade externa inicial.
- **Melhorias de UX no Modal de Marketplace**: Adicionado estado visual de feedback com botão de "Tentar novamente".

</details>

## v1.16.4 - 2026-08-17 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.4/Toolbox_1.16.4_x64-setup.exe)
<details>
<summary>Ver detalhes da versao</summary>

## Modo Claro e Escuro
- **Sincronização de Tema**: Integração completa do hook `useTheme` para gerenciar os modos `light`, `dark` e `system`.
- **Alternância Rápida no Cabeçalho**: Adicionado botão de toggle (`☀️`/`🌙`) na barra de ações principal para troca instantânea de tema.
- **Detecção do Sistema Operacional**: Adicionado listener em tempo real para `prefers-color-scheme`, atualizando a interface dinamicamente conforme o sistema do usuário.
- **Configurações e Persistência**: Sincronização do `<select>` de temas em Configurações com o `localStorage` e persistência no arquivo `theme.txt` do backend Tauri.
- **Contraste Visual no Modo Claro**: Ajuste nos componentes `TitleBar` e modais para uso dos tokens semânticos CSS, garantindo alto contraste e perfeita legibilidade.

</details>

## v1.16.3 - 2026-08-14 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.3/Toolbox_1.16.3_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - (sem novas adições nesta versão)

- Changed:
  - Modo do instalador de atualização configurado para `basicUi` no Windows para exibir a barra de progresso da instalação e solicitar a elevação do UAC do Windows.

- Fixed:
  - Correção na desserialização do catálogo do Marketplace: adicionados valores padrão e tolerância a campos ausentes (`language`, `icon`, `author`, `command`), eliminando o erro ao abrir o Marketplace.
  - Correção na instalação de atualizações do Toolbox no Windows: adicionada execução com elevação de Administrador (`runas` / UAC) caso o updater nativo encontre restrições de permissão.

- Removed:
  - (sem itens nesta versão)

- Security:
  - (sem alterações de segurança nesta versão)

</details>

## v1.16.2 - 2026-08-14 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.2/Toolbox_1.16.2_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - (sem novas adições nesta versão)

- Changed:
  - Mecanismo de busca de comandos otimizado com algoritmo de relevância ponderada: correspondências pelo nome do comando (exatas, prefixo ou palavras) agora têm prioridade máxima sobre correspondências em argumentos, caminhos ou URLs.

- Fixed:
  - Correção na ordenação de resultados da busca, evitando que comandos secundários com URLs extensas sejam exibidos antes de comandos diretamente relevantes pelo nome.

- Removed:
  - (sem itens nesta versão)

- Security:
  - (sem alterações de segurança nesta versão)

</details>

## v1.16.1 - 2026-08-14 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.1/Toolbox_1.16.1_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - (sem novas adições nesta versão)

- Changed:
  - Exclusão de plugins agora protege diretórios de desenvolvimento (plugins locais/embutidos), impedindo remoção acidental de arquivos do projeto em desenvolvimento.

- Fixed:
  - Correção na exclusão de comandos e plugins: impede que a remoção de um plugin em diretório de desenvolvimento/workspace apague os arquivos físicos do disco (Issue #10).

- Removed:
  - (sem itens nesta versão)

- Security:
  - Prevenção contra exclusão acidental de arquivos locais de plugins em desenvolvimento.

</details>

## v1.16.0 - 2026-08-14 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.16.0/Toolbox_1.16.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Destaque visual no ícone do Marketplace (carrinho 🛒) com token de destaque `var(--accent)`, tooltip informativa e badge com contagem exata quando houver plugins com atualização disponível.
  - Destaque visual no ícone de Configurações (⚙️) com token de destaque `var(--accent)`, tooltip indicando a nova versão e badge de aviso `!` quando houver update do Toolbox.
  - Seção dedicada "Atualizações do Sistema" na modal de Configurações, exibindo a versão atual instalada e o botão "Atualizar agora" exclusivamente quando houver nova versão disponível.

- Changed:
  - Fluxo de atualização de plugins no Marketplace: atualizações de plugins já instalados agora ocorrem de forma direta e isolada via backend IPC, preservando 100% dos comandos cadastrados em `commands.json` sem solicitar nova parametrização.

- Fixed:
  - Eliminação da chamada indevida do modal de criação de comando (`InstallPluginModal`) ao clicar em "Atualizar" em plugins existentes.

- Removed:
  - (sem itens nesta versão)

- Security:
  - Preservação da integridade de comandos e configurações locais durante o ciclo de vida de atualização de plugins.

</details>

## v1.15.0 - 2026-08-13 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.15.0/Toolbox_1.15.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Design System completo em React (`tokens.ts`, `global.css`) com 80+ variáveis CSS, 3 temas visuais (light, dark, high-contrast) e conformidade WCAG 2.1 AA.
  - Biblioteca de 15 novos componentes visuais reutilizáveis em `src/components/` (`Button`, `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`, `FormGroup`, `ResultArea`, `PluginCard`, `PluginHeader`, `CopyButton`, etc.).
  - Especificação e executor do Protocolo IPC v1.0 assíncrono via STDIN/STDOUT JSON (NDJSON) em Rust (`src-tauri/src/protocol.rs`) e SDK Python (`plugins/shared/python/toolbox_protocol.py`).
  - Modais nativas integradas em React (`StractJsonModal`, `ConverterDataModal`, `GeradorMarcacoesModal`, `GeradorAfdModal`) com comunicação via protocolo IPC v1.0 e fallback gracioso para Tkinter.
  - Recursos de segurança avançados no Marketplace (`src-tauri/src/marketplace.rs`): checksum SHA-256 e proteção Zip Slip contra extrações maliciosas.

- Changed:
  - Modelo de manifesto evoluído para PluginManifest v2 (`src-tauri/src/plugin.rs`), incorporando validação estrita dos campos `protocol_version`, `capabilities` e `min_toolbox_version`.
  - Desacoplamento da camada de domínio dos plugins em módulos Python puros e testáveis (`test_domain.py`).

- Fixed:
  - Validação pós-instalação de pacotes baixados do Marketplace garantindo consistência do arquivo de entrada e integridade do `plugin.json`.

- Removed:
  - (sem itens nesta versão)

- Security:
  - Proteção estrita Zip Slip durante a extração de plugins para prevenir substituição de arquivos fora do diretório de destino.
  - Suporte à verificação de integridade dos pacotes do catálogo por SHA-256.

</details>

## v1.14.0 - 2026-08-03 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.14.0/Toolbox_1.14.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a campos opcionais dinâmicos no plugin Gerador de Marcações, com seletor tipo combobox e remoção individual de campos.
  - Geração de INSERTs com múltiplos horários (HORACC) e intervalo de datas, incluindo filtro por dias da semana.
  - Máscara automática de horário (HH:MM) nos campos Entrada/Saída e parâmetros noturnos da Calculadora de Jornadas, preservando o cursor.
  - Captura de stdout e stderr dos plugins pelo executor, com envio ao log interno do toolbox e identificação por tag `plugin::<nome>`.

- Changed:
  - Plugin Calculadora de Jornadas: aplicação de tema escuro completo ao TreeView, entradas e totais, com destaque visual para colunas editáveis.
  - Comportamento de edição na tabela de jornadas: um clique abre o editor inline, conteúdo atual é selecionado e navegação por TAB entre Entrada/Saída e nova linha.
  - Plugin Gerador de Marcações: UI reorganizada em layout com scroll, seções de campos fixos, principais e opcionais, e melhoria na geração de SQL para SQL Server e Oracle.
  - Executor de plugins: passa a capturar stdout/stderr, registrar logs internamente e, no Windows, evitar abertura de janela de terminal. Campo `message` do RunResult passa a ser sempre serializado para o frontend.

- Fixed:
  - Correção do comportamento do cursor durante a digitação de horários na Calculadora de Jornadas (não volta para posições anteriores ao aplicar a máscara).
  - Limitação consistente de 4 dígitos para entrada de hora (HHMM) nos campos de jornada, evitando valores inválidos na máscara.

- Removed:
  - (sem itens nesta versão)

- Security:
  - (sem alterações relacionadas à segurança nesta versão)

</details>

## v1.13.0 - 2026-08-03 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.13.0/Toolbox_1.13.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a campos opcionais dinâmicos no plugin Gerador de Marcações, com seletor tipo combobox e remoção individual de campos.
  - Geração de INSERTs com múltiplos horários (HORACC) e intervalo de datas, incluindo filtro por dias da semana.
  - Máscara automática de horário (HH:MM) nos campos Entrada/Saída e parâmetros noturnos da Calculadora de Jornadas, preservando o cursor.

- Changed:
  - Plugin Calculadora de Jornadas: aplicação de tema escuro completo ao TreeView, entradas e totais, com destaque visual para colunas editáveis.
  - Comportamento de edição na tabela de jornadas: um clique abre o editor inline, conteúdo atual é selecionado e navegação por TAB entre Entrada/Saída e nova linha.
  - Plugin Gerador de Marcações: UI reorganizada em layout com scroll, seções de campos fixos, principais e opcionais, e melhoria na geração de SQL para SQL Server e Oracle.
  - Backend executor (RunResult): campo `message` deixa de ser omitido quando `None` e passa a ser sempre serializado para o frontend.

- Fixed:
  - Correção do comportamento do cursor durante a digitação de horários na Calculadora de Jornadas (não volta para posições anteriores ao aplicar a máscara).
  - Limitação consistente de 4 dígitos para entrada de hora (HHMM) nos campos de jornada, evitando valores inválidos na máscara.

- Removed:
  - (sem itens nesta versão)

- Security:
  - (sem alterações nesta versão)

</details>

## v1.12.0 - 2026-07-24 [Download](https://github.com/rodrigolessadev/toolbox/releases/download/v1.12.0/Toolbox_1.12.0_x64-setup.exe)
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a downloads e instalações com verificação de integridade via hash SHA-256 no catálogo de plugins.
  - Registro estruturado de eventos de execução e telemetria básica no backend Tauri.

- Changed:
  - Otimização do tempo de inicialização da janela principal e tratamento assíncrono de busca.

- Fixed:
  - Ajuste na persistência de comandos favoritos no `commands.json`.

- Removed:
  - (sem itens nesta versão)

- Security:
  - Proteção de integridade nos pacotes de plugins baixados do repositório remoto.

</details>

## v1.11.1 - 2026-07-23
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Definição de um logger global baseado em arquivo para centralizar os registros da aplicação.

- Changed:
  - Ajustes cosméticos de formatação em código de extração de ícone no Windows.
  - Logger padrão deixa de usar saída no console (stderr) e passa a depender do logger de arquivo.

- Fixed:
  - Tratamento de erros do catálogo do marketplace com logs detalhados para falhas de rede, leitura e JSON inválido.
  - Fluxo de download e instalação de plugins mais robusto, com logs em falhas de rede, criação de pastas e processamento do ZIP.

- Removed:
  - Saída de logs via `env_logger` no console padrão (stderr).

- Security:
  - Validação adicional do arquivo de plugin baixado, verificando se o conteúdo retornado possui assinatura de ZIP antes da extração.

</details>

## v1.11.0 - 2026-07-23
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Configuração de markdown no site com Shiki (tema `github-dark-dimmed`) e suporte preparado para GFM.
  - Nova versão da página de arquitetura com linguagem mais amigável e front-matter para SEO.

- Changed:
  - `astro.config.mjs` atualizado para o modelo de saída estática do Astro 5, com domínio fixo `https://toolbox.seudominio.com.br`.
  - Stack do site ajustada para versões compatíveis com Astro 5 (`astro`, `@astrojs/mdx`, `@astrojs/react`, `@astrojs/sitemap`, `@astrojs/vercel`).
  - Favicon do site redesenhado com ícone minimalista.
  - Conteúdo da página de arquitetura simplificado e voltado para usuários finais em vez de detalhes internos de implementação.

- Fixed:
  - N/A (nenhuma correção de bug específica identificada neste patch).

- Removed:
  - N/A (não houve remoção de funcionalidades, apenas substituição de conteúdo/visual).

- Security:
  - N/A (nenhuma alteração diretamente relacionada à segurança identificada).

</details>

## v1.10.0 - 2026-07-22
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Comando Tauri `update_command` para atualizar e renomear comandos existentes.
  - Payload `UpdateCommandPayload` no backend com suporte a `favorite`.
  - Suporte a marcação de favoritos diretamente ao criar comandos no frontend.
  - Fluxo completo de edição de comandos via modal (nome, tipo, URL/path/args, ícone, favorito).
  - Foco automático no campo de busca ao retornar para a janela ou aba da aplicação.

- Changed:
  - Criação de comandos passa a respeitar o campo `favorite` enviado pelo frontend.
  - Modal de comando agora diferencia visualmente modo criação e modo edição (título e texto do botão).
  - Estilo dos títulos de comandos atualizado para permitir quebra de linha e evitar truncamento.

- Fixed:
  - Removida a limitação de não conseguir editar comandos existentes (agora podem ser atualizados em vez de recriados).

- Removed:
  - Nenhum recurso removido nesta versão.

- Security:
  - Sem alterações relacionadas à segurança nesta versão.

</details>

## v1.9.1 - 2026-07-21
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Ao detectar o atalho `Ctrl+Space`: foco automático no campo de busca principal e fechamento de modais temporários (Add, Settings, Marketplace).

- Changed:
  - Comportamento de navegação e atalhos de teclado refinados.

- Fixed:
  - Prevenção do comportamento padrão do navegador ao pressionar `Ctrl+Space`.

- Removed:
  - N/A

- Security:
  - Sem alterações de segurança nesta versão.

</details>

## v1.9.0 - 2026-07-21
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a auto-update via `tauri-plugin-updater`, com endpoint de releases no GitHub.
  - Campo de argumentos extras para comandos do tipo "Aplicativo", com parsing que respeita aspas.
  - Campo de argumentos na modal de criação de comandos, com hint sobre uso semelhante ao "Destino" de atalhos do Windows.

- Changed:
  - Ordem das abas na modal de comandos: agora a aba padrão é "Link", seguida de "Aplicativo" e "Plugin".
  - Comportamento da busca: o texto é limpo após executar um comando com Enter.
  - Ícones do aplicativo e instalador MSI atualizados para refletir a nova versão.

- Fixed:
  - Melhoria de UX ao criar comandos e executar buscas, reduzindo confusão com filtros persistentes.

- Removed:
  - N/A

- Security:
  - Configuração de chave pública de updater e geração de artefatos de atualização, garantindo integridade das atualizações baixadas.

</details>

## v1.8.0 - 2026-07-21
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a argumentos extras em comandos do tipo aplicativo, com parsing de argumentos respeitando aspas, similar ao campo "Destino" de atalhos do Windows.
  - Integração com o Tauri Updater, incluindo geração de artefatos de atualização e configuração de endpoint GitHub para `latest.json`.
  - Campo `pubkey` na configuração da aplicação para validação de atualizações assinadas.

- Changed:
  - Comportamento da busca: ao executar um comando via teclado, a caixa de pesquisa é limpa automaticamente.
  - Modal de criação de comando: aba padrão alterada para "Link" e nova ordem das abas (Link, Aplicativo, Plugin).
  - Seção de aplicativo no modal: separação entre campo de executável e campo de argumentos opcionais, com texto de ajuda.
  - Atualização dos ícones da aplicação (PNG/ICO) e do instalador MSI.

- Fixed:
  - Refinamento de UX na execução de comandos pela busca, evitando que a mesma query permaneça após execução.

- Removed:
  - Nenhuma funcionalidade removida nesta versão.

- Security:
  - Adição de chave pública na configuração da aplicação para suportar validação de artefatos de atualização.
  - Estrutura inicial de configuração do plugin de updater, preparando o fluxo de updates assinados.

</details>

## v1.7.0 - 2026-07-21
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Suporte a argumentos extras em comandos de tipo "Aplicativo" (campo `args` no backend e frontend).
  - Parser de linha de comando que respeita aspas simples e duplas ao executar aplicativos.
  - Integração com `tauri-plugin-updater`, com artefatos de atualização e endpoint configurado para GitHub Releases.
  - Novo conjunto de ícones para o aplicativo desktop.

- Changed:
  - Modal de novo comando abre na aba "Link" por padrão e reorganiza a ordem das abas (Link → Aplicativo → Plugin).
  - Formulário de comando de aplicativo separado em campos de executável e argumentos, com dicas de uso.
  - Campo de busca é limpo automaticamente após executar um comando via Enter, melhorando a experiência de uso.
  - Configuração Tauri ajustada para gerar artefatos de atualização (`createUpdaterArtifacts`).

- Fixed:
  - Evita manter o texto de busca após execução de comando, reduzindo confusão na navegação de resultados.

- Removed:
  - Nenhuma funcionalidade foi removida nesta versão.

- Security:
  - Introduz suporte a atualização assinada via chave pública (`pubkey`), fortalecendo a segurança no processo de distribuição e update do aplicativo.

</details>

## v1.6.0 - 2026-07-20
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Abas de filtro na lista de comandos (Todos, Favoritos, Plugins, Links, Apps, Histórico)
  - Integração do painel de histórico como aba dedicada na interface
  - Suporte a ícones de comandos:
    - Favicon automático para links via `fetch_favicon`
    - Extração de ícones de executáveis via novo comando `extract_exe_icon`
    - Ícones Lucide para plugins (dependência `lucide-react` e LucideIconPicker)
  - Possibilidade de marcar comandos como favoritos diretamente na criação
  - ErrorBoundary no frontend para capturar e exibir erros de renderização
  - Constante `MAX_HISTORY` para controle de tamanho do histórico

- Changed:
  - Layout principal da aplicação (header com marca, barra de busca, tabs e lista de comandos)
  - Fluxo de teclado (ESC limpa busca/fecha modais e foca input; Enter executa comando ativo; setas navegam na lista)
  - Inicialização do logger, que agora recebe o diretório de logs resolvido pelo `AppHandle`
  - Estrutura do `commands.json`, agora agrupando comandos em um objeto raiz `"commands"`
  - Apresentação dos itens da lista, com ícones de fallback por tipo e ações mais visíveis
  - Textos e UX do SettingsModal, toasts e modais em geral
  - Configuração de build do Vite, criando chunk separado para `lucide-react`

- Fixed:
  - Limite do histórico para evitar crescimento indefinido do arquivo (mantém apenas as últimas 100 entradas)
  - Uso do campo `command_type` na badge do HistoryPanel em vez de `kind`

- Removed:
  - Targets de bundle `deb`, `appimage` e `dmg` (foco em Windows: MSI e NSIS)
  - Lógica de histórico acoplada ao hook `useToast` (responsabilidades separadas)

- Security:
  - Sem alterações específicas de segurança nesta versão, além de melhorias indiretas de robustez (limite de histórico e melhor tratamento de erros de UI).

</details>

## v1.5.0 - 2026-07-20
<details>
<summary>Ver detalhes da versão</summary>

- Added:
  - Script de inicialização de tema em `index.html` usando `localStorage` e `prefers-color-scheme`
  - Tokens de tema para campos de entrada (`--input-bg`, `--input-border`) e estilos específicos para SettingsModal e sistema de toasts
  - Configuração de `build.rs` em `src-tauri/Cargo.toml` para personalização de build

- Changed:
  - Atualização das dependências para Tauri 2.x e reorganização de plugins (`opener`, `dialog`, `global-shortcut`)
  - Capabilities padrão mais restritas, removendo acesso direto a shell e filesystem
  - Setup do backend garantindo diretórios de dados/histórico e mantendo o app funcional mesmo quando o atalho global Ctrl+Space não puder ser registrado
  - Contrato de histórico no frontend (`HistoryEntry`) usando strings literais para tipo de comando
  - Estilização de inputs, modais, ícones de comando e preview de favicon para melhor consistência entre temas claro/escuro

- Fixed:
  - Download de favicon passa a validar `content-type`, evitando salvar respostas HTML (erros 404 etc.) como imagens
  - Pequenas melhorias de robustez na inicialização e no armazenamento de comandos

- Removed:
  - Módulo de plugins nativos (`PluginManager`), incluindo descoberta dinâmica e execução de plugins externos
  - Módulo de erros customizados (`AppError/AppResult`)
  - Módulo central de modelos (`models.rs`) em favor de uma estrutura mais enxuta e alinhada com os comandos atuais
  - Permissões de shell e filesystem nas capabilities default

- Security:
  - Endurecimento do fluxo de download de favicons ao aceitar apenas content-types iniciados em `image/`, reduzindo o risco de tratar conteúdo inesperado como imagem

</details>
