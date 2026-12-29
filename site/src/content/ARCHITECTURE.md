---
title: "Como o Toolbox funciona"
description: "Entenda a arquitetura moderna do Toolbox (Windows & Linux), persistência central e execução de plugins."
---

O **Toolbox** é uma plataforma de produtividade e lançador inteligente (*launcher*) multiplataforma (**Windows e Linux**), construída com **Tauri v2**, **Rust**, frontend em **React + TypeScript** e um ecossistema modular de plugins em **Python + pywebview**.

---

## 🏛️ As Três Camadas Arquiteturais

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| **Core & Shell Nativo** | Rust + Tauri v2 | Gerencia janela nativa leve, atalhos globais (`Ctrl+Space`), IPC seguro, auto-updater (`latest.json` / AppImage), elevação UAC e banco SQLite. |
| **Interface do Usuário** | React + TypeScript + Vite | Busca instantânea FTS5, abas de comandos/snippets/scripts, Marketplace integrado e temas Material Design 3 (claro/escuro). |
| **Ecossistema de Plugins** | Python 3.12 + pywebview | Aplicações especializadas usando utilitários compartilhados (`shared/web_utils.py` e `shared/ui/` M3) em processos isolados. |

---

## 🗄️ Estrutura de Diretórios no Sistema Operacional

Quando instalado, o Toolbox centraliza dados, logs e plugins no diretório do usuário:

```text
%APPDATA%\com.toolbox.desktop\   (Windows)
├── toolbox.db                   ← Banco SQLite Central com FTS5 (comandos, snippets, histórico)
├── logs\                        ← Logs rotativos diários (toolbox-*.log, stract-json-*.log, etc.)
├── editor_themes\               ← Temas compartilhados entre Markdown Viewer e Stract JSON
└── plugins\                     ← Plugins instalados localmente via Marketplace
    ├── converter-data\
    ├── logon-aws\
    ├── markdown-viewer\
    ├── office-viewer\
    ├── quick-chat\
    ├── stract-json\
    ├── tarefas\
    └── temp-secret\
```

No Windows, o instalador já inclui o **runtime Python Embedded 3.12.9**, eliminando a necessidade de instalação manual de Python.

---

## ⚡ Fluxo de Execução de um Comando

Ao abrir o Toolbox (`Ctrl + Space`), digitar um termo e pressionar `Enter`:

1. **Busca e Ranqueamento:** O motor em Rust consulta o índice FTS5 no SQLite e combina comandos cadastrados, snippets, scripts inline e executáveis descobertos no `PATH`.
2. **Identificação do Tipo:** Resolve se o alvo é **Link Web**, **Aplicativo Local**, **Snippet**, **Script Inline** ou **Plugin**.
3. **Despacho Assíncrono:**
   - **Link:** aberto no navegador padrão via API do SO (incluindo delegação ao host Windows sob WSL2).
   - **Aplicativo / PATH:** processo nativo via `std::process::Command` (com suporte a elevação UAC via `Ctrl+Shift+Enter` no Windows).
   - **Snippet:** cópia imediata do template para a área de transferência.
   - **Script Inline:** execução controlada de PowerShell ou Batch.
   - **Plugin:** inicialização isolada do `main.py` em `pywebview`.
4. **Registro no Histórico:** persistência automática no `toolbox.db`.

---

## 🏬 Descoberta e Ciclo de Vida de Plugins

- O Marketplace consulta o `catalog.json` oficial no GitHub Releases.
- A instalação/atualização baixa o `.zip`, valida sua integridade e descompacta em `plugins/`.
- A sincronização de documentação no site ocorre automaticamente em releases `minor`, `major` e 1ª publicação via workflow `plugin-docs-sync`.

---

## 🚀 Próximos Passos

- [Como cadastrar comandos e usar o Marketplace](/docs/commands)
- [Guia de Desenvolvimento de Plugins](/docs/plugins)
- [Roadmap do Projeto](/docs/roadmap)
