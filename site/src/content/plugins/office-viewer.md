---
id: "office-viewer"
name: "Visualizador de Documentos"
description: "Visualizador leve e somente leitura para arquivos CSV, XLS, XLSX, DOCX e DOC."
version: "1.1.0"
author: "Rodrigo Lessa"
language: "python"
command: "office-viewer"
icon: "file-spreadsheet"
tags: ["csv", "excel", "xlsx", "xls", "docx", "doc", "viewer", "planilha", "documento"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/office-viewer-1.1.0/office-viewer.zip"
updated_at: "2026-12-30"
---

# 📊 Visualizador de Documentos (Office Viewer)

O **Visualizador de Documentos** é um leitor leve, offline e **somente leitura** para inspecionar planilhas e documentos de escritório (`CSV`, `XLS`, `XLSX`, `DOCX` e `DOC`) sem precisar abrir suítes pesadas.

> **Requisito mínimo:** Toolbox **`v1.37.0`** ou superior.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Digite `office-viewer` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

- **Planilhas (`CSV`, `XLS`, `XLSX`):** leitura estruturada em abas e tabelas com carregamento offline via SheetJS CE empacotado localmente.
- **Documentos (`DOCX`, `DOC`):** visualização limpa e rápida de texto e formatação via Mammoth offline.
- **100% offline e somente leitura:** nenhum arquivo é enviado para a internet nem modificado acidentalmente no disco.
- **Visual unificado Material Design 3:** alternância fluida entre tema claro e escuro.

---

<!-- docs-sync:start -->
<!-- docs-sync: v1.1.0 -->

## 🆕 Novidades na v1.1.0

### Novidades
- **office-viewer (`#387`):** controle de Zoom (`− | 100% | +`) unificado no canto inferior direito da barra de status, suporte a zoom (`60%–200%`, passo `10%`) tanto em **documentos** (`.docx`/`.doc`) quanto em **planilhas** (`.csv`/`.xls`/`.xlsx`, via `--sheet-zoom-factor` preservando cabeçalhos `sticky`), e atalho `Ctrl + Scroll` com persistência debounced na sessão.

## What's Changed
* feat(office-viewer): unificar Zoom, suportar planilhas e Ctrl+Scroll by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/394
* feat(ci): atualizar sha256 em catalog.json automaticamente no release by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/395
* feat(senior-api-client): novo plugin cliente de APIs para Senior X e JobConvo (#390) by @rodrigolessadev in https://github.com/rodrigolessadev/toolbox-plugins/pull/396


**Full Changelog**: https://github.com/rodrigolessadev/toolbox-plugins/compare/stract-json-2.4.0...office-viewer-1.1.0
<!-- docs-sync:end -->
