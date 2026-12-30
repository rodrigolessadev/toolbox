---
id: "quick-chat"
name: "Quick Chat"
description: "Chat de comandos rápidos extensível: intervalo entre datas, gerador de CPF para testes e transformações de texto."
version: "1.1.0"
author: "Rodrigo Lessa"
language: "python"
command: "quick-chat"
icon: "message-square-code"
tags: ["chat", "comandos", "datas", "cpf", "texto", "utilidade"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/quick-chat-1.1.0/quick-chat.zip"
updated_at: "2026-12-30"
---

# 💬 Quick Chat

O **Quick Chat** centraliza pequenos utilitários do dia a dia em uma interface de comandos rápidos em formato de conversa — ideal para cálculos instantâneos, geração de dados de teste e transformações rápidas de texto.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Digite `quick-chat` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

- **Intervalo entre datas:** calcule rapidamente diferença em dias e períodos úteis ou corridos.
- **Gerador de CPF para testes:** produza CPFs sintéticos válidos para ambientes de QA e desenvolvimento.
- **Transformações de texto:** converta maiúsculas/minúsculas, remova espaços extras e aplique formatações úteis em segundos.
- **Arquitetura extensível:** novos comandos rápidos podem ser adicionados sem poluir o launcher principal.

---

<!-- docs-sync:start -->
<!-- docs-sync: v1.1.0 -->

## 🆕 Novidades na v1.1.0

## Quick Chat v1.1.0

### Novidades (#419)
- **Composer multilinha:** o campo de entrada agora é um `<textarea>` com auto-resize (até `160px`), preservando quebras de linha ao colar listas. Pressione **`Enter`** para enviar e **`Shift + Enter`** para quebrar linha.
- **Comando `AS >` (Aspas Simples — SQL):** formata listas (um item por linha) com `'aspas simples'` e vírgula entre os itens, escapando aspas simples internas (`'` → `''`), com botão secundário **Copiar aspas duplas**.
- **Comando `AD >` (Aspas Duplas — JSON):** formata listas com `"aspas duplas"` usando escape JSON válido (`json.dumps`), com botão secundário **Copiar aspas simples**.
<!-- docs-sync:end -->
