# Política de Privacidade & LGPD — Toolbox

> **Última revisão:** 30/12/2026 (referência `v1.39+`)  
> **Resumo executivo:** o **Toolbox** é um aplicativo desktop **100% local e sem nuvem própria**. Ele **não** coleta telemetria, **não** exibe anúncios, **não** envia arquivos/bancos de dados para servidores externos e **não** realiza crash reporting automático.

---

## 1. Declaração LGPD (Lei nº 13.709/2018)

Em conformidade com o princípio da transparência, o Toolbox **não** utiliza a afirmação genérica de *"nunca trata dados pessoais"*. Em vez disso, declara com precisão:

- O aplicativo **não envia nem armazena dados pessoais em nuvem própria do desenvolvedor** (exceto se o usuário enviar voluntariamente o formulário manual de **Feedback**, detalhado na Seção 3).
- Por ser uma ferramenta de produtividade local, o Toolbox e seus plugins **podem abrir, exibir ou armazenar localmente dados pessoais inseridos, colados ou importados pelo próprio usuário** — como comandos, links internos, logs técnicos, documentos Word/PDF, planilhas CSV/Excel, arquivos Markdown/JSON e anotações de tarefas.
- O **usuário (ou a organização onde a estação de trabalho está homologada)** permanece como controlador exclusivo desses arquivos e dados locais.
- Credenciais temporárias manipuladas pelo plugin **`temp-secret`** são armazenadas localmente de forma criptografada (**AES-256-GCM + Windows DPAPI**), vinculadas ao perfil do usuário no sistema operacional.

---

## 2. Mapa de Armazenamento Local e Retenção

### Diretório Central de Dados

- **Windows:** `%APPDATA%\com.toolbox.desktop\`
- **Linux / macOS:** diretório de dados do aplicativo Tauri (ex.: `~/.local/share/com.toolbox.desktop/`) e `~/.toolbox/` para diretórios compartilhados criados pelos plugins Python fora do Windows.

| Caminho / Artefato | Conteúdo Armazenado | Retenção | Observações |
|---|---|---|---|
| `toolbox.db` | Banco SQLite local contendo comandos, histórico de execução, configurações do app e dados estruturados de plugins que utilizam persistência central. | **Indefinida (até exclusão pelo usuário)** | Permanência 100% local; nunca transmitido externamente. |
| `logs/` | Logs técnicos diários do shell (`toolbox-DD-MM-YYYY.log`) e dos plugins (ex.: `markdown-viewer-DD-MM-YYYY.log`, `stract-json-DD-MM-YYYY.log`). | **Automática: 7 dias** (`LOG_RETENTION_DAYS = 7`) | Expurgo automático de arquivos com 7 dias ou mais na inicialização e rotação diária. |
| `plugins/` | Binários/scripts dos plugins instalados manualmente via Marketplace. | **Enquanto instalados** | Remoção imediata ao desinstalar o plugin no Marketplace ou excluir a pasta. |
| `icons/` | Favicons baixados ou ícones extraídos de atalhos cadastrados pelo usuário. | **Enquanto o comando existir / até exclusão manual** | Armazenados localmente em disco. |
| `editor_themes/` | Temas de cores personalizados/importados compartilhados entre `markdown-viewer` e `stract-json`. | **Indefinida (até exclusão pelo usuário)** | Arquivos `.json` apenas com paletas de cores. |
| `markdown_viewer_session/`, `stract_json_session/`, `office_viewer_session/` | Estado de sessão (**Hot Exit**) e metadados de abas abertas pelos respectivos plugins. | **Até fechar a aba / limpar sessão** | Para abas de imagem, PDF e Office (`office-viewer`, `markdown-viewer`, `stract-json`), apenas metadados/caminhos são gravados — **nunca** `base64` ou bytes binários. |
| `OneDrive\Toolbox\Backups`, `Documents\Toolbox Backups` ou `~/.toolbox_backup` | Cópias de backup acionadas pelo usuário (resolvidas conforme prioridade em `src-tauri/src/paths.rs`). | **Sob controle do usuário** | **Atenção em ambientes corporativos:** caso o OneDrive pessoal ou corporativo esteja ativo, `OneDrive\Toolbox\Backups` seguirá automaticamente a política de sincronização/retenção do OneDrive. Para manter cópias estritamente locais, prefira `Documents\Toolbox Backups` (Windows) ou `~/.toolbox_backup` (Linux/macOS). |
| `theme.txt` | Preferência de tema (`dark`, `light` ou `system`) em fallback de inicialização. | **Indefinida (até exclusão)** | Sem dados pessoais. |

---

## 3. Único Envio Opcional de Dados: Formulário de Feedback

O único fluxo capaz de enviar dados fornecidos pelo usuário para fora da máquina é o **formulário manual de Feedback**, acionado exclusivamente mediante clique no botão **Enviar** (tanto no app quanto no site):

- **Destino:** `VITE_FEEDBACK_WEBHOOK_URL` (Google Apps Script gravando em planilha Google Sheets).
- **Campos enviados:** `action`, `type` (categoria), `message` (texto digitado), `email` *(opcional)*, `version`, `platform`, `page_url` e `timestamp`.
- **Proteções:** envio somente após ação explícita do usuário, validação de tamanho (`10` a `5.000` caracteres), campo honeypot anti-spam e timeout de `10s`.
- **Recomendação:** não insira senhas, tokens ou dados pessoais sensíveis na mensagem de feedback.

Para detalhes técnicos sobre os 4 fluxos de rede do aplicativo, consulte [SECURITY.md](./SECURITY.md).

---

## 4. Exclusão Completa de Dados & Desinstalação

### Painel Nativo no Aplicativo (`v1.39.0+`)

Em **Configurações → Privacidade & Dados**, o Toolbox exibe os caminhos locais exatos do banco SQLite (`toolbox.db`), logs e diretórios de dados, e oferece botão de **limpeza de histórico e cache local com confirmação explícita**, sem necessidade de comandos no terminal.

### Remoção Total (Desinstalação)

O usuário pode remover **100% dos dados locais** a qualquer momento, sem necessidade de solicitar exclusão a terceiros (exceto se tiver enviado feedback voluntário com e-mail).

### Windows (PowerShell)

1. Feche completamente o Toolbox (incluindo o ícone na bandeja do sistema).
2. Desinstale o aplicativo em **Configurações → Aplicativos → Toolbox → Desinstalar**.
3. Para remover todos os dados locais, logs, plugins instalados e sessões:

```powershell
Remove-Item -Recurse -Force "$env:APPDATA\com.toolbox.desktop" -ErrorAction SilentlyContinue
# Opcional: remover backups locais (revise antes se deseja preservar cópias)
Remove-Item -Recurse -Force "$env:USERPROFILE\Documents\Toolbox Backups" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "$env:USERPROFILE\.toolbox_backup" -ErrorAction SilentlyContinue
```

> Se você utilizou o diretório de backup sincronizado em `%OneDrive%\Toolbox\Backups`, revise e remova a pasta manualmente se desejar apagar backups históricos.

### Linux

1. Feche o Toolbox completamente.
2. Remova o pacote instalado (`sudo apt remove toolbox` para `.deb`, ou apague o arquivo `.AppImage`).
3. Remova todos os dados locais, plugins, logs e sessões:

```bash
rm -rf ~/.local/share/com.toolbox.desktop ~/.toolbox ~/.toolbox_backup
```

---

## 5. Direitos do Titular e Contato

Como os dados operacionais residem integralmente no dispositivo do usuário, os direitos previstos na LGPD (acesso, correção, portabilidade e eliminação) são exercidos diretamente pelo próprio usuário sobre seus arquivos e banco SQLite local (`toolbox.db`).

Para dúvidas sobre privacidade ou solicitação de remoção de uma mensagem enviada voluntariamente via **Feedback**, abra uma solicitação no repositório oficial ou utilize o canal privado em:  
`https://github.com/rodrigolessadev/toolbox/security/advisories/new`
