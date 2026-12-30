---
id: "markdown-viewer"
name: "Visualizador de Markdown"
description: "Visualizador e editor de Markdown com títulos dinâmicos de abas, retenção de sessão (Hot Exit) e suporte a GFM."
version: "1.22.0"
author: "Rodrigo Lessa"
language: "python"
command: "markdown-viewer"
icon: "file-text"
tags: ["markdown", "viewer", "editor", "docs", "session", "utilidade"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/markdown-viewer-1.22.0/markdown-viewer.zip"
updated_at: "2026-12-30"
---

# 📝 Visualizador e Editor de Markdown (GFM)

O **Visualizador de Markdown** é um visualizador e editor completo com **CodeMirror 6**, renderização em tempo real de **GitHub Flavored Markdown (GFM)**, múltiplas abas, Explorador de arquivos, temas compartilhados e retenção automática de sessão (*Hot Exit*).

> **Requisito mínimo:** Toolbox **`v1.37.0`** ou superior.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Digite `markdown-viewer` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

### 1. Editor CodeMirror 6 & Suporte Avançado a GFM
- Syntax highlighting para Markdown e blocos de código (`SQL`, `JSON`, `Python`, `JS/TS`, `HTML`, `XML`, `YAML`, `CSS`, `Shell`, `PowerShell`).
- *Code folding* (inclusive seções `[#####...`), fechamento/destaque de colchetes, multi-cursor (`Ctrl + D`), busca/substituição `Ctrl + F` em **pt-BR** e colagem inteligente preservando formatação.
- Renderização rica de tabelas, **checkboxes interativos**, callouts semânticos (`Erro`, `Atenção`, `Sucesso`) e diagramas Mermaid.

### 2. Temas Compartilhados (`editor_themes/`)
- Inicia por padrão com **Dracula**, com suporte a **Padrão M3**, **Customizado** e importação/exportação de temas **Toolbox** e **VS Code (JSONC)**.
- Temas salvos são persistidos no diretório central compartilhado `editor_themes/` — reutilizáveis também pelo **Stract JSON**.

### 3. Múltiplas Abas, Explorador & Hot Exit
- Abra múltiplos documentos com títulos dinâmicos, menu de contexto nas abas e indicador visual de alterações pendentes.
- Explorador lateral recolhível com scroll vertical/horizontal e criação/renomeação/movimentação/exclusão de arquivos e pastas aninhadas.
- Retenção automática de sessão (*Hot Exit*) preservando abas abertas, conteúdo não salvo, tema e estado dos painéis.

### 4. Modos de Visualização & Atalhos
- 👁️ **Visualização**, ✏️ **Editor** e 🌓 **Dividido (Split)** com sincronização de rolagem.
- `Ctrl + N` / `Ctrl + T`: Nova Aba · `Ctrl + W`: Fechar Aba · `Ctrl + O`: Abrir · `Ctrl + S`: Salvar · `Ctrl + B` / `Ctrl + I`: Negrito / Itálico · `Ctrl + F`: Buscar (pt-BR).

---

<!-- docs-sync:start -->
<!-- docs-sync: v1.22.0 -->

## 🆕 Novidades na v1.22.0

## Visualizador de Markdown v1.22.0

### Novidades (#417)
- **Atalho `F2` para renomear no Explorador:** pressione `F2` para renomear o arquivo ou pasta selecionado na árvore lateral (ou o arquivo da aba ativa quando ele estiver dentro da pasta aberta). Atalho também listado no modal de ajuda (`F1` / `Ctrl + /`).
- **Drag-and-drop interno no Explorador:** arraste arquivos e pastas diretamente sobre outra pasta ou sobre a área vazia da árvore (raiz) para movê-los com feedback visual, sincronização automática das abas abertas e isolamento total do overlay global de abrir arquivos externos.
<!-- docs-sync:end -->
