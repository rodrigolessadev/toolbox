---
id: "temp-secret"
name: "Credenciais Temporárias"
description: "Armazena credenciais temporárias criptografadas (AES-256-GCM + Windows DPAPI) dentro das pastas de evidências."
version: "1.0.1"
author: "Rodrigo Lessa"
language: "python"
command: "temp-secret"
icon: "shield-check"
tags: ["segurança", "credenciais", "dpapi", "windows", "evidências", "temporário"]
download_url: "https://github.com/rodrigolessadev/toolbox-plugins/releases/download/temp-secret-1.0.1/temp-secret.zip"
updated_at: "2026-12-22"
---

# 🔐 Credenciais Temporárias

O **Credenciais Temporárias** armazena logins, tokens e senhas de uso efêmero diretamente junto às pastas de evidências, utilizando criptografia forte **AES-256-GCM** protegida por **Windows DPAPI**.

---

## 🚀 Como Abrir o Plugin

1. Abra o **Toolbox** (`Ctrl + Space`).
2. Digite `temp-secret` e pressione `Enter`.

---

## 📖 Principais Funcionalidades

- **Criptografia autenticada (AES-256-GCM):** os segredos nunca são salvos em texto claro no disco.
- **Proteção vinculada ao usuário (Windows DPAPI):** a chave de proteção é derivada e protegida pelo perfil nativo do Windows.
- **Armazenamento contextual:** mantenha as credenciais associadas à pasta de evidências do atendimento ou projeto, facilitando descarte ao final da demanda.
- **Cópia rápida e segura:** visualize ou copie credenciais com 1 clique mantendo o fluxo de trabalho ágil.
