---
title: "Guia de Plugins"
description: "Conheça os 8 plugins oficiais do Toolbox e o padrão compartilhado para criar os seus em Python + pywebview."
---

Um **plugin** é um utilitário ou aplicação independente que o Toolbox executa sem necessidade de saber Rust nem recompilar o launcher principal. Plugins são organizados em diretórios isolados com manifesto `plugin.json` e interface moderna Material Design 3.

---

## 📦 Plugins Oficiais Integrados (8)

Todos os plugins abaixo estão disponíveis para instalação em 1 clique no **Marketplace do Toolbox**:

| Plugin | Versão | O que faz | Categoria |
|---|---|---|---|
| [`stract-json`](/plugins/stract-json) | `2.1.0` | Editor e visualizador JSON & Logs Kibana com CodeMirror 6, Dracula, Sumário e escapes | Análise |
| [`markdown-viewer`](/plugins/markdown-viewer) | `1.17.0` | Visualizador e editor GFM com CodeMirror 6, temas compartilhados e Hot Exit | Documentação |
| [`logon-aws`](/plugins/logon-aws) | `1.7.2` | Logon AWS SSO, túneis SSM One-Click e credenciais IAM RDS (standalone ou Marketplace) | Infraestrutura |
| [`tarefas`](/plugins/tarefas) | `1.6.0` | Gerenciador de tarefas com edição ágil no chat, abas dinâmicas, Markdown e anexos | Produtividade |
| [`converter-data`](/plugins/converter-data) | `1.2.0` | Conversão bidirecional entre data/hora, serial Excel/Lotus, Epoch Unix e ISO 8601 | Utilitário |
| [`temp-secret`](/plugins/temp-secret) | `1.0.1` | Credenciais temporárias criptografadas (AES-256-GCM + Windows DPAPI) | Segurança |
| [`quick-chat`](/plugins/quick-chat) | `1.0.1` | Chat de comandos rápidos (datas, gerador de CPF para testes, texto) | Utilitário |
| [`office-viewer`](/plugins/office-viewer) | `1.0.0` | Visualizador offline somente leitura para CSV, XLS, XLSX, DOCX e DOC | Documentação |

---

## 🛠️ Estrutura Oficial e Utilitários Compartilhados

O padrão oficial para plugins gráficos é **Python 3.12 + `pywebview`** reutilizando a base compartilhada do ecossistema (**single source of truth**):

```text
plugins/
├── shared/
│   ├── web_utils.py        ← create_plugin_window(), ícone taskbar/AppUserModelID, clipboard
│   ├── db_utils.py         ← get_central_logs_dir(), acesso padronizado ao SQLite Central
│   └── ui/
│       ├── toolbox-theme.css  ← Tokens oficiais Material Design 3 (claro/escuro)
│       └── icons.js           ← Biblioteca SVG vetorial offline (data-icon)
└── meu-plugin/
    ├── plugin.json         ← Manifesto com metadados e versão
    ├── main.py             ← Entrypoint (chama create_plugin_window() e expõe API)
    ├── domain.py           ← Regras de negócio puras (100% testáveis)
    └── ui/
        ├── index.html
        ├── app.js
        └── style.css
```

### Criando a janela com `shared/web_utils.py`

Use sempre `create_plugin_window()` para padronizar inicialização, ícone nativo, `AppUserModelID` no Windows e ponte `pywebview.api`:

```python
from pathlib import Path
from shared.web_utils import BasePluginApi, create_plugin_window

PLUGIN_DIR = Path(__file__).resolve().parent

class MeuPluginApi(BasePluginApi):
    def saudar(self, nome: str) -> dict:
        return {"success": True, "mensagem": f"Olá, {nome}!"}

if __name__ == "__main__":
    create_plugin_window(
        title="Meu Plugin",
        entry_html=PLUGIN_DIR / "ui" / "index.html",
        js_api=MeuPluginApi(),
        plugin_dir=PLUGIN_DIR,
        width=960,
        height=680,
    )
```

---

## 📄 O Arquivo `plugin.json`

```json
{
  "name": "Meu Plugin",
  "version": "1.0.0",
  "description": "Descrição curta do que o plugin faz",
  "author": "Seu Nome",
  "entry": "main.py",
  "language": "python",
  "icon": "sparkles",
  "min_toolbox_version": "1.37.0",
  "theme_version": "material-3"
}
```

---

## 🚀 Como Instalar e Executar

1. **Pelo Marketplace (Recomendado):** abra o Toolbox (`Ctrl + Space`), acesse **Marketplace** e clique em **Instalar / Atualizar**.
2. **Desenvolvimento Local:** coloque a pasta do plugin em `%APPDATA%\com.toolbox.desktop\plugins\` (Windows) ou no diretório de plugins configurado no Linux.

---

## 💡 Boas Práticas

- **100% Offline:** evite CDNs externas; empacote JS/CSS/ícones localmente e reutilize `shared/ui/toolbox-theme.css` e `shared/ui/icons.js`.
- **Persistência Central:** use `toolbox.db` (via `shared/db_utils.py`) e grave logs no diretório central (`logs/`).
- **Temas Compartilhados:** para editores de código/texto, compartilhe temas do usuário em `editor_themes/`.
- **Responsividade:** execute I/O e chamadas demoradas fora da thread principal da UI.
