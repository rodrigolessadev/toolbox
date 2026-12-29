---
title: "Como cadastrar comandos e usar o Marketplace"
description: "Passo a passo para gerenciar Links, Apps, Plugins, Snippets, Scripts inline, Comandos do PATH, UAC e Backup automático no Toolbox."
---

O Toolbox permite executar e organizar **links**, **aplicativos**, **plugins**, **snippets de texto**, **scripts inline** e **comandos descobertos automaticamente no `PATH`**, tanto no **Windows** quanto no **Linux**.

---

## 🏬 Como Instalar Plugins via Marketplace

O jeito mais simples de estender o Toolbox é através do **Marketplace de Plugins nativo**:

1. Abra o Toolbox apertando `Ctrl + Space`.
2. Acesse a aba **Marketplace** no topo da janela.
3. Filtre por nome ou tag e clique em **Instalar / Atualizar** (ou **Atualizar todos**).
4. O Toolbox baixa o pacote, valida sua integridade e ativa o comando imediatamente.

---

## ➕ Cadastrando Comandos Manuais

Clique no botão **+** (Adicionar Comando) no canto superior direito da paleta e escolha o tipo:

### 1. Links (Web)
- **Nome do comando:** termo de busca (ex.: `github`, `jira`, `gmail`).
- **URL:** endereço completo (ex.: `https://github.com`).
- **Ícone personalizado:** emoji, ícone vetorial ou imagem/favícon customizado (`v1.27.0+`).

### 2. Aplicativos Locais (`.exe` / binários)
- **Nome do comando:** termo de ativação (ex.: `code`, `dbeaver`, `notepad`).
- **Caminho do executável** e **Argumentos** *(opcionais)*.
- **Elevação Administrativa (UAC no Windows):** pressione **`Ctrl + Shift + Enter`** ao executar um aplicativo ou script que exija privilégios elevados.

> [!TIP]
> No Windows, use **"Copiar como caminho"** (`Ctrl + Shift + C`) no Explorador para colar o caminho do `.exe` sem erros.

### 3. Snippets de Texto (`v1.25.0+`)
- Cadastre templates reutilizáveis (respostas rápidas, queries SQL, trechos Markdown ou comandos recorrentes).
- Ao acionar o snippet pela paleta, o conteúdo é copiado instantaneamente para a área de transferência, pronto para colar.

### 4. Scripts Inline — PowerShell / Batch (`v1.23.0+` / `v1.24.0+`)
- Escreva e execute pequenos scripts **PowerShell** ou **Batch** diretamente no comando cadastrado, sem precisar manter arquivos `.ps1`/`.bat` avulsos no disco.
- Ideal para automações de diagnóstico, limpeza de cache e tarefas operacionais rápidas.

---

## 🧭 Descoberta de Comandos do PATH / Sistema (`v1.31.0+` / `v1.32.0+`)

- O Toolbox detecta executáveis disponíveis no `PATH` do sistema operacional diretamente pela busca unificada.
- Digite o nome da ferramenta (ex.: `git`, `wt`, `code`, `calc`) e pressione `Enter` — ou `Ctrl + Shift + Enter` para elevar como Administrador no Windows.

---

## ✏️ Editando, Favoritando e Removendo Comandos

- **Favoritar (Fixar no topo):** clique na **estrela** ao lado do item para priorizá-lo nos resultados.
- **Ícones personalizados:** personalize visualmente qualquer comando no editor de comandos.
- **Editar / Remover:** use os ícones de **lápis** ou **lixeira** ao passar o mouse sobre o comando.

---

## 💾 Backup & Sincronização Automática (`v1.26.0+`)

- Todos os comandos, snippets, histórico FTS5 e configurações ficam no banco SQLite Central (`toolbox.db`).
- Configure **Backup & Sincronização automática** nas Configurações para manter cópias de segurança periódicas e restaurar facilmente em outra máquina.

```text
Windows: %APPDATA%\com.toolbox.desktop\toolbox.db
Linux:   ~/.config/com.toolbox.desktop/toolbox.db (ou ~/.toolbox/)
```
