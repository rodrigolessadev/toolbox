---
id: "stract-json"
name: "Stract JSON"
description: "Extração de estruturas JSON embutidas em logs e textos não estruturados."
version: "2.4.0"
author: "Rodrigo Lessa"
language: "python"
command: "stract-json"
icon: "scan-search"
tags: ["dev", "json", "kibana", "logs", "editor", "extração", "dados"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/stract-json-2.4.0/stract-json.zip"
updated_at: "2026-12-30"
---

# 🧩 Stract JSON — Editor & Visualizador de JSON e Logs Kibana

O **Stract JSON** evoluiu de um extrator simples para um **Editor e Visualizador completo de JSON & Logs Kibana**, mantendo 100% de compatibilidade com a extração rápida de campos e suporte a execução 100% offline.

> **Requisito mínimo:** Toolbox **`v1.37.0`** ou superior.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Digite `stract-json` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

### 1. Editor CodeMirror 6 Offline & Tema Dracula
- **Realce de sintaxe JSON** com `@codemirror/lang-json`, numeração de linhas, *code folding*, destaque de colchetes/chaves e busca `Ctrl + F` traduzida para **pt-BR**.
- **Tema padrão `Dracula`**, alinhado ao Visualizador de Markdown, com suporte a `Padrão M3`, `Customizado` e temas compartilhados em `editor_themes/`.
- **Validação em tempo real:** banner de erro destacando linha, coluna e trecho com marcador `^` — clique no banner para pular direto ao erro.
- **Formatação e utilidades:** botões **Formatar 2**, **4 esp.**, **Minificar** e **Extrair → Nova Aba**.

### 2. Leitor Inteligente para Logs Kibana
- **Badges de metadados automáticos** (`level`, `tenant`, `contextId`, `requestId`, `pod`, `@timestamp`) com cópia em 1 clique.
- **Árvore JSON interativa e colapsável** (`Expandir` / `Recolher`), sincronizada com as cores `--cm-*` do tema ativo.
- **Parser single-pass de escapes:** expande `\r\n`, `\n`, `\r`, `\t`, `\"`, `\\`, `\/`, `\b`, `\f`, `\uXXXX` e duplos escapes (`\\n`, `\\\\`), além de strings multilinhas já decodificadas pelo `JSON.parse()`, mantendo o valor original em **Copiar Bruto**.
- **JSON stringificado aninhado:** detecta e renderiza automaticamente payloads JSON dentro de strings.
- **Logs mistos & filtro por campo:** extrai múltiplos blocos JSON automaticamente e filtra qualquer campo em tempo real (inclusive dentro de JSONs aninhados).

### 3. Múltiplas Abas, Hot Exit, Explorador & Sumário (Outline)
- **Múltiplas abas** com persistência automática (*Hot Exit*), confirmação de fechamento para abas sujas, *Drag & Drop* e menu de contexto.
- **Explorador lateral recolhível** com filtro, toggle `.json`/todos e CRUD completo (criar arquivos/pastas aninhados, renomear, mover e excluir).
- **Painel de Sumário (Outline)** navegável: lista chaves/subchaves de JSON válido e blocos de logs Kibana (com badges `ERROR`/`WARN`/`INFO` e indicador de JSON aninhado), filtro rápido e navegação sincronizada para o Editor (CM6) e o Leitor (auto-expansão dos nós pais + destaque visual).

---

## ⌨️ Atalhos Úteis

- `Ctrl + T` / `Ctrl + N`: Nova Aba
- `Ctrl + O`: Abrir Arquivo Local
- `Ctrl + S` / `Ctrl + Shift + S`: Salvar / Salvar Como
- `Ctrl + W`: Fechar Aba Ativa
- `Ctrl + F`: Buscar / Substituir (pt-BR)
- `Ctrl + Tab` / `Ctrl + 1..9`: Navegar entre Abas

---

<!-- docs-sync:start -->
<!-- docs-sync: v2.4.0 -->

## 🆕 Novidades na v2.4.0

### Novidades
- **stract-json (`#386`):** adicionado controle de Zoom (`− | 100% | +`) no canto inferior direito da barra de status e atalho `Ctrl + Scroll` para Editor (CodeMirror 6), Leitor Inteligente, previews Office (`60%–200%`, passo `10%`) e imagens (`20%–400%`, passo `20%`, sincronizado com `tab.imageZoom`). Clicar no percentual reseta para `100%`; preferência persistida na sessão; controle oculto em abas PDF.

## What's Changed
* feat(stract-json): adicionar controle de Zoom e Ctrl+Scroll by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/392


**Full Changelog**: https://github.com/rodrigolessadev/toolbox-plugins/compare/markdown-viewer-1.19.0...stract-json-2.4.0
<!-- docs-sync:end -->
