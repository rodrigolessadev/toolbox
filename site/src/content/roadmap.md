---
title: "Roadmap do Toolbox"
description: "Funcionalidades entregues recentemente e próximos passos do ecossistema Toolbox."
---

Esta página reúne o histórico de **funcionalidades entregues recentemente** e os **próximos passos planejados** para o ecossistema Toolbox.

---

## ✅ Funcionalidades Entregues Recentemente

### 1. Ecossistema & Marketplace
- **Marketplace de Plugins Integrado:** download, instalação, atualização (individual ou em lote) e desinstalação de 8 plugins oficiais via `catalog.json`.
- **Sincronização Automática de Documentação:** workflow `plugin-docs-sync` abrindo PRs automáticos de documentação em releases `new`, `minor` e `major`.
- **Hub de Release Automatizado (`toolbox-release`):** Quality Gates, botões de bump SemVer e publicação padronizada no GitHub Releases.
- **Padrão Oficial Material Design 3:** unificação visual com `shared/web_utils.py`, `shared/ui/` e tokens compartilhados (`toolbox-tokens`).

### 2. Multiplataforma, Segurança & Armazenamento
- **Empacotamento Multiplataforma (Windows & Linux):** instaladores nativos `.exe`/`.msi` (com Python Embedded 3.12.9) e `.deb`/`.AppImage` (com auto-update in-place no Linux), além de suporte a WSL2.
- **Banco de Dados Central SQLite com FTS5:** persistência unificada em `toolbox.db` com busca instantânea, histórico e backup/sincronização automática.
- **Credenciais Temporárias (`temp-secret`):** armazenamento efêmero criptografado com **AES-256-GCM + Windows DPAPI** junto às pastas de evidências.

### 3. Produtividade & Ferramentas Integradas
- **Snippets de Texto:** expansão rápida e cópia em 1 clique de templates reutilizáveis direto pela paleta.
- **Scripts Inline (PowerShell / Batch):** execução rápida de automações sem arquivos avulsos no disco, com elevação UAC (`Ctrl+Shift+Enter`).
- **Descoberta de Comandos do PATH & Ícones Personalizados:** integração nativa com utilitários do sistema e customização visual.
- **Editores CodeMirror 6 & Temas Compartilhados:** **Visualizador de Markdown (GFM)** e **Stract JSON (Editor/Visualizador JSON & Logs Kibana)** compartilhando `editor_themes/` e tema padrão Dracula.
- **Visualizador de Documentos (`office-viewer`) & Logon AWS (`logon-aws`):** leitura offline de planilhas/docs e conexão SSO/SSM One-Click (com instalador Windows standalone).

---

## 🎯 Próximos Passos & Em Desenvolvimento

### Conforto & Customização
- **Atalhos Globais Customizáveis:** permitir redefinir a combinação principal além de `Ctrl + Space`.
- **Agrupamento de Comandos:** organizar atalhos em grupos/pastas (ex.: Trabalho, QA, Infraestrutura).
- **Modo Barra Compacta:** opção de barra de busca minimalista fixada na tela.

### Automações & Ecossistema
- **Workflows Encadeados:** executar sequências de comandos (ex.: conectar túnel AWS → abrir DBeaver).
- **Agendamento de Tarefas Locais:** rotinas periódicas de limpeza ou sincronização.
- **Extensão da CLI & Novos Plugins:** expansão do catálogo oficial mantendo o padrão offline M3.

### Nuvem & Distribuição
- **Sincronização Híbrida em Nuvem:** backup cifrado opcional para provedores externos.
- **Suporte a macOS:** avaliação de empacotamento e atalhos globais para macOS.
