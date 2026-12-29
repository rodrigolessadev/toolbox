---
id: "markdown-viewer"
name: "Visualizador de Markdown"
description: "Visualizador e editor de Markdown com títulos dinâmicos de abas, retenção de sessão (Hot Exit) e suporte a GFM."
version: "1.18.0"
author: "Rodrigo Lessa"
language: "python"
command: "markdown-viewer"
icon: "file-text"
tags: ["markdown", "viewer", "editor", "docs", "session", "utilidade"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/markdown-viewer-1.18.0/markdown-viewer.zip"
updated_at: "2026-12-29"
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
<!-- docs-sync: v1.18.0 -->

## 🆕 Novidades na v1.18.0

## Visualizador de Markdown v1.18.0

### Novidades
- **Pré-visualização somente leitura de imagens:** suporte nativo a `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.bmp`, `.ico` e `.svg` (renderizado via `<img>`, com controles de zoom e ajuste à tela).
- **Pré-visualização somente leitura de PDF:** abertura em aba com `Blob URL` e botão **Abrir no visualizador do sistema** como fallback.
- **Pré-visualização Office embutida (reuso em runtime):** arquivos `.csv`, `.xls`, `.xlsx`, `.docx` e `.doc` reutilizam o `office-viewer` instalado sob demanda (sem duplicar bibliotecas no `.zip`). Caso o `office-viewer` não esteja instalado, um aviso amigável orienta a instalação pelo Marketplace.
- **Edição restrita a Markdown:** abas não-`.md` exibem o badge **Somente leitura**, mantêm ícones diferenciados no Explorador (modo `Tudo`) e bloqueiam edição e salvamento (`Ctrl+S`).
- **Hot Exit leve:** sessões salvam apenas metadados/caminhos para abas somente leitura, sem gravar `base64` ou conteúdo binário.

## What's Changed
* feat(markdown-viewer): pré-visualização somente leitura de imagens, PDF e Office (Closes #368) by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/370


**Full Changelog**: https://github.com/rodrigolessadev/toolbox-plugins/compare/stract-json-2.2.2...markdown-viewer-1.18.0
<!-- docs-sync:end -->
