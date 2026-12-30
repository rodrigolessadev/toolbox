import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sun, Moon, Plus, ShoppingBag, Settings, History, X, MessageSquarePlus } from "lucide-react";
import { listen } from "@tauri-apps/api/event";
import { api, AppPolicy, CommandEntry } from "./lib/api";
import { useCommands } from "./hooks/useCommands";
import { useHistory } from "./hooks/useHistory";
import { useTheme } from "./hooks/useTheme";
import { TitleBar } from "./components/TitleBar";
import { CommandList } from "./components/CommandList";
import { SystemCommandList } from "./components/SystemCommandList";
import { HistoryPanel } from "./components/HistoryPanel";
import { AddCommandModal } from "./components/AddCommandModal";
import { SettingsModal } from "./components/SettingsModal";
import { MarketplaceModal } from "./components/MarketplaceModal";
import { FeedbackModal } from "./components/FeedbackModal";
import "./styles/global.css";

type ToastKind = "success" | "error" | "info";
type Tab = "all" | "favorites" | "plugin" | "link" | "application" | "clipboard" | "script" | "history" | "system";

interface Toast {
  id: number;
  message: string;
  kind: ToastKind;
}

const TABS: { id: Tab; label: string }[] = [
  { id: "all",         label: "Todos" },
  { id: "favorites",   label: "★ Favoritos" },
  { id: "plugin",      label: "Plugins" },
  { id: "link",        label: "Links" },
  { id: "application", label: "Apps" },
  { id: "clipboard",   label: "Snippets" },
  { id: "script",      label: "Scripts" },
  { id: "history",     label: "Histórico" },
  { id: "system",      label: "Sistema" },
];

function scoreCommand(name: string, entry: CommandEntry, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 0;

  const n = name.toLowerCase().trim();
  const url = (entry.url || "").toLowerCase();
  const path = (entry.path || "").toLowerCase();
  const args = (entry.args || "").toLowerCase();
  const text = (entry.text_content || "").toLowerCase();
  const desc = (entry.description || "").toLowerCase();

  // 1. Match exato no nome do comando
  if (n === q) return 1000;

  // 2. Nome do comando inicia com o termo
  if (n.startsWith(q)) return 800 - Math.min(100, n.length - q.length);

  // 3. Nome do comando contem a palavra
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wordRegex = new RegExp(`\\b${escaped}`);
  if (wordRegex.test(n)) return 600;

  // 4. Nome contem a substring
  if (n.includes(q)) return 500;

  // 5. Argumentos ou Descrição do comando contem a query
  if (args.includes(q) || desc.includes(q)) return 300;

  // 6. Path do executavel/plugin ou conteúdo de texto contem a query
  if (path.includes(q)) {
    if (path.endsWith(q) || path.includes(`/${q}`) || path.includes(`\\${q}`)) return 250;
    return 200;
  }
  if (text.includes(q)) return 200;

  // 7. URL contem a query (menor prioridade)
  if (url.includes(q)) return 100;

  return -1;
}

export default function App() {
  const { theme, resolvedTheme, setTheme, toggle } = useTheme();
  const [showAdd, setShowAdd]                   = useState(false);
  const [showSettings, setShowSettings]         = useState(false);
  const [showMarketplace, setShowMarketplace]   = useState(false);
  const [showFeedback, setShowFeedback]         = useState(false);
  const [policy, setPolicy]                     = useState<AppPolicy | null>(null);
  const [query, setQuery]               = useState("");
  const [activeIndex, setActiveIndex]   = useState(0);
  const [tab, setTab]                   = useState<Tab>("all");
  const contentRef                      = useRef<HTMLElement>(null);
  const [editingCommand, setEditingCommand] = useState<{ name: string; entry: CommandEntry } | null>(null);

  const { commands, reload } = useCommands();
  const loadPluginIcons = useCallback(async () => {
    try {
      const list = await api.listPlugins();
      const map: Record<string, string> = {};
      for (const p of list) {
        if (p.icon) {
          const leaf = p.path.replace(/\\/g, "/").split("/").filter(Boolean).pop()?.toLowerCase();
          if (leaf) map[leaf] = p.icon;
          map[p.name.toLowerCase()] = p.icon;
        }
      }
      setPluginIcons(map);
    } catch (err) {
      console.warn("Falha ao carregar ícones de plugins:", err);
    }
  }, []);

  useEffect(() => {
    loadPluginIcons();
  }, [loadPluginIcons]);
  const { history, reload: reloadHistory } = useHistory();

  const [pluginIcons, setPluginIcons] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastIdRef             = useRef(0);
  const inputRef               = useRef<HTMLInputElement>(null);

  const focusInput = useCallback(() => {
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  // Banner e estados de atualização
  const [updateVersion, setUpdateVersion] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [pluginUpdatesCount, setPluginUpdatesCount] = useState(0);

  // Banner e recuperação automática de backup
  const [backupPrompt, setBackupPrompt] = useState<import("./lib/api").BackupStatus | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);

  useEffect(() => {
    if (Object.keys(commands).length === 0) {
      api.checkAutoBackupAvailable().then((status) => {
        if (status) setBackupPrompt(status);
      }).catch(() => {});
    } else {
      setBackupPrompt(null);
    }
  }, [commands]);

  const handleRestoreFromPrompt = async () => {
    if (!backupPrompt) return;
    setRestoringBackup(true);
    try {
      await api.restoreFromAutoBackup();
      await reload();
      setBackupPrompt(null);
      push("Comandos restaurados com sucesso a partir do backup automático!", "success");
    } catch (e) {
      push(`Falha ao restaurar backup: ${e instanceof Error ? e.message : String(e)}`, "error");
    } finally {
      setRestoringBackup(false);
    }
  };

  const handleDismissBackupPrompt = () => {
    setBackupPrompt(null);
  };

  useEffect(() => {
    api.getPolicy()
      .then((p) => { if (p) setPolicy(p); })
      .catch(() => { /* fallback permissivo padrão */ });
  }, []);

  const allowMarketplace = policy?.allow_marketplace ?? true;
  const allowFeedback = policy?.allow_feedback ?? true;

  const checkPluginUpdates = useCallback(async () => {
    if (!allowMarketplace) {
      setPluginUpdatesCount(0);
      return;
    }
    try {
      const catalog = await api.fetchCatalog();
      const updates = catalog.filter((p) => p.status === "update_available").length;
      setPluginUpdatesCount(updates);
    } catch {
      // Silencioso em caso de erro de rede
    }
  }, [allowMarketplace]);

  useEffect(() => {
    checkPluginUpdates();
  }, [checkPluginUpdates]);

  useEffect(() => {
    const unlisten = listen<{ version: string; body?: string }>("update-available", (event) => {
      setUpdateVersion(event.payload.version);
    });
    return () => { unlisten.then((f) => f()); };
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden) focusInput();
    };

    window.addEventListener("focus", focusInput);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("focus", focusInput);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [focusInput]);

  const push = useCallback((message: string, kind: ToastKind = "info") => {
    const id = ++toastIdRef.current;
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const handleInstallUpdate = useCallback(async () => {
    setUpdating(true);
    try {
      const res = await api.installUpdate();
      setUpdateVersion(null);
      if (res.command_to_run) {
        // Tenta copiar o comando para o clipboard e notifica o usuário com instrução
        try {
          await navigator.clipboard.writeText(res.command_to_run);
          push(`${res.message} (Comando de instalação copiado para a Área de Transferência!)`, "info");
        } catch {
          push(`${res.message} Execute: ${res.command_to_run}`, "info");
        }
      } else {
        push(res.message || "Atualização processada com sucesso!", "success");
      }
    } catch (e) {
      push(`Falha ao instalar atualização: ${e instanceof Error ? e.message : String(e)}`, "error");
    } finally {
      setUpdating(false);
    }
  }, [push]);

  const [systemCommands, setSystemCommands] = useState<import("./lib/api").SystemCommandItem[]>([]);
  const [builtinSystemCommands, setBuiltinSystemCommands] = useState<import("./lib/api").SystemCommandItem[]>([]);
  const [enableSystemCommands, setEnableSystemCommands] = useState<boolean>(() => {
    const saved = localStorage.getItem("toolbox_enable_system_commands");
    return saved !== null ? saved === "true" : true;
  });

  const handleToggleEnableSystemCommands = useCallback((enabled: boolean) => {
    setEnableSystemCommands(enabled);
    localStorage.setItem("toolbox_enable_system_commands", String(enabled));
  }, []);

  useEffect(() => {
    if (enableSystemCommands) {
      api.listSystemCommands().then((list) => {
        if (Array.isArray(list)) setSystemCommands(list);
      }).catch((e) => {
        console.warn("Falha ao carregar comandos do sistema:", e);
      });
    }
  }, [enableSystemCommands]);

  useEffect(() => {
    api.listBuiltinSystemCommands().then((list) => {
      if (Array.isArray(list)) setBuiltinSystemCommands(list);
    }).catch((e) => {
      console.warn("Falha ao carregar catálogo curado de sistema:", e);
    });
  }, []);

  const filteredSystemCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return builtinSystemCommands;
    return builtinSystemCommands.filter((item) =>
      item.name.toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q)
    );
  }, [builtinSystemCommands, query]);

  // ── Lista filtrada e ordenada por relevância + tab ───────────
  const filtered = useMemo<import("./components/CommandList").ListItemTuple[]>(() => {
    const q = query.trim().toLowerCase();
    let all = Object.entries(commands);

    if (tab === "favorites")                all = all.filter(([, e]) => e.favorite);
    else if (tab !== "all")                 all = all.filter(([, e]) => e.type === tab);

    if (!q) {
      const sorted = all.sort(([nameA, entryA], [nameB, entryB]) => {
        if (entryA.favorite && !entryB.favorite) return -1;
        if (!entryA.favorite && entryB.favorite) return 1;
        return nameA.localeCompare(nameB);
      });
      return sorted.map(([name, entry]) => [name, entry, false]);
    }

    const scored: { item: import("./components/CommandList").ListItemTuple; score: number; isSystem: boolean }[] = all
      .map(([name, entry]) => ({
        item: [name, entry, false] as import("./components/CommandList").ListItemTuple,
        score: scoreCommand(name, entry, q),
        isSystem: false,
      }))
      .filter(({ score }) => score >= 0);

    // Se a descoberta de comandos do sistema estiver ativa e na aba geral/aplicativos
    if (enableSystemCommands && (tab === "all" || tab === "application")) {
      const existingNames = new Set(all.map(([n]) => n.toLowerCase()));
      const firstWord = q.split(/\s+/)[0];

      for (const sys of systemCommands) {
        const sysNameLower = sys.name.toLowerCase();
        if (existingNames.has(sysNameLower)) continue;

        let sysScore = -1;
        if (sysNameLower === q || sysNameLower === firstWord) {
          sysScore = 450;
        } else if (sysNameLower.startsWith(q) || sysNameLower.startsWith(firstWord)) {
          sysScore = 380 - Math.min(80, sysNameLower.length - q.length);
        } else if (sysNameLower.includes(q)) {
          sysScore = 250;
        } else if (sys.description && sys.description.toLowerCase().includes(q)) {
          sysScore = 180;
        }

        if (sysScore > 0) {
          const entry: CommandEntry = {
            type: "application",
            path: sys.path,
            description: sys.description || "Comando do Sistema",
            icon: sys.is_elevated_required ? "shield" : "terminal",
            favorite: false,
            run_as_admin: sys.is_elevated_required,
          };
          scored.push({
            item: [sys.name, entry, true],
            score: sysScore,
            isSystem: true,
          });
        }
      }
    }

    scored.sort((a, b) => {
      // 1. Comandos cadastrados pelo usuário sempre têm precedência sobre comandos do sistema
      if (a.isSystem !== b.isSystem) {
        return a.isSystem ? 1 : -1;
      }
      // 2. Maior pontuação de busca
      if (b.score !== a.score) return b.score - a.score;
      // 3. Favoritos primeiro
      if (a.item[1].favorite && !b.item[1].favorite) return -1;
      if (!a.item[1].favorite && b.item[1].favorite) return 1;
      // 4. Ordem alfabética
      return a.item[0].localeCompare(b.item[0]);
    });

    return scored.map(({ item }) => item);
  }, [commands, query, tab, enableSystemCommands, systemCommands]);

  useEffect(() => {
    setActiveIndex(0);
    contentRef.current?.scrollTo?.({ top: 0 });
  }, [query, tab]);

  useEffect(() => {
    const currentLen = tab === "system" ? filteredSystemCommands.length : filtered.length;
    setActiveIndex((i) => (currentLen === 0 ? 0 : Math.min(i, currentLen - 1)));
  }, [filtered.length, filteredSystemCommands.length, tab]);

  // ───── execute ─────
  const execute = useCallback(async (name: string, options?: { run_as_admin?: boolean; copy_link?: boolean; args?: string }) => {
    try {
      const targetName = name;
      let effectiveArgs = options?.args;
      const qTrim = query.trim();
      if (!effectiveArgs && qTrim.includes(" ")) {
        const parts = qTrim.split(/\s+/);
        if (parts[0].toLowerCase() === name.toLowerCase()) {
          effectiveArgs = qTrim.substring(parts[0].length).trim();
        }
      }

      const result = await api.runCommand(targetName, {
        run_as_admin: options?.run_as_admin,
        copy_link: options?.copy_link,
        args: effectiveArgs,
      });

      if (result.ok) {
        push(result.message ?? `Comando "${name}" executado.`, "success");
        setQuery("");
        setActiveIndex(0);
        contentRef.current?.scrollTo?.({ top: 0 });
      } else if (result.message) {
        push(result.message, "info");
      }
      await reloadHistory();

      if (result.ok) {
        const entryType = commands[targetName]?.type;
        const isSilentAction = entryType === "clipboard" || options?.copy_link === true;
        await api.restorePreviousWindow(isSilentAction).catch(() =>
          api.minimizeWindow().catch(() => {})
        );
      }
    } catch (e) {
      push(`Falha ao executar "${name}": ${e instanceof Error ? e.message : String(e)}`, "error");
    }
  }, [commands, query, reloadHistory, push]);

  // ───── Teclado ─────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable = target && (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      );

      if (e.key === "Escape") {
        if (showAdd)              { setShowAdd(false);              return; }
        if (showSettings)         { setShowSettings(false);         return; }
        setQuery("");
        setActiveIndex(0);
        contentRef.current?.scrollTo?.({ top: 0 });
        inputRef.current?.focus();
        return;
      }

      if (e.code === "Space" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setShowAdd(false);
        setShowSettings(false);
        setShowMarketplace(false);
        setEditingCommand(null);
        focusInput();
        return;
      }

      if (isEditable) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const maxLen = tab === "system" ? filteredSystemCommands.length : filtered.length;
        setActiveIndex((i) => Math.min(Math.max(0, maxLen - 1), i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter") {
        if (tab === "system") {
          if (filteredSystemCommands.length > 0 && activeIndex >= 0 && activeIndex < filteredSystemCommands.length) {
            e.preventDefault();
            execute(filteredSystemCommands[activeIndex].name, { run_as_admin: Boolean(e.ctrlKey) });
          }
          return;
        }
        if (filtered.length > 0 && activeIndex >= 0 && activeIndex < filtered.length) {
          e.preventDefault();
          const [cmdName, cmdEntry] = filtered[activeIndex];
          const isCtrl = Boolean(e.ctrlKey);
          const execOptions =
            cmdEntry.type === "link"
              ? { copy_link: isCtrl }
              : { run_as_admin: isCtrl };
          execute(cmdName, execOptions);
        }
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        setShowAdd(true);
      } else if (e.key === "," && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        setShowSettings(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, filteredSystemCommands, tab, activeIndex, showAdd, showSettings, execute, focusInput]);

  // Enter no input
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (tab === "history") return;
      const isCtrl = Boolean(e.ctrlKey);
      if (tab === "system") {
        if (filteredSystemCommands.length > 0 && activeIndex >= 0 && activeIndex < filteredSystemCommands.length) {
          e.preventDefault();
          execute(filteredSystemCommands[activeIndex].name, { run_as_admin: isCtrl });
        }
        return;
      }
      if (filtered.length > 0 && activeIndex >= 0 && activeIndex < filtered.length) {
        e.preventDefault();
        const [cmdName, cmdEntry] = filtered[activeIndex];
        const execOptions =
          cmdEntry.type === "link"
            ? { copy_link: isCtrl }
            : { run_as_admin: isCtrl };
        execute(cmdName, execOptions);
      } else if (query.trim()) {
        e.preventDefault();
        const trimmed = query.trim();
        const exactEntry = commands[trimmed];
        const execOptions =
          exactEntry?.type === "link"
            ? { copy_link: isCtrl }
            : { run_as_admin: isCtrl };
        execute(trimmed, execOptions);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const maxLen = tab === "system" ? filteredSystemCommands.length : filtered.length;
      setActiveIndex((i) => Math.min(Math.max(0, maxLen - 1), i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    }
  };

  const clearHistory = async () => {
    try {
      await api.clearHistory();
      await reloadHistory();
      push("Histórico limpo.", "success");
    } catch {
      push("Falha ao limpar histórico.", "error");
    }
  };

  const openPluginFolder = async (): Promise<string | null> => {
    try {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const selected = await open({ directory: true, multiple: false, title: "Pasta do plugin" });
      return typeof selected === "string" ? selected : null;
    } catch {
      push("Falha ao abrir seletor de pastas.", "error");
      return null;
    }
  };

  const openDataDir = async () => {
    try { await api.openPath(await api.getDataDir()); }
    catch { push("Falha ao abrir pasta de dados.", "error"); }
  };

  const openLogsDir = async () => {
    try { await api.openPath(await api.getLogsDir()); }
    catch { push("Falha ao abrir pasta de logs.", "error"); }
  };

  return (
    <div className="app">
      {/* ── Barra de título ── */}
      <TitleBar />

      {/* ── Header: brand + ações ── */}
      <div className="app__header">
        <div className="app__brand">
          <span className="app__brand-icon">⚡</span>
          <span className="app__brand-name">Toolbox</span>
        </div>
        <div className="app__header-actions">
          <button
            type="button"
            className="app__icon-btn"
            onClick={toggle}
            title={`Alternar tema (atual: ${resolvedTheme === "dark" ? "Escuro" : "Claro"})`}
            aria-label="Alternar tema"
          >
            {resolvedTheme === "dark" ? (
              <Moon size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Sun size={15} strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="app__icon-btn"
            onClick={() => setShowAdd(true)}
            title="Novo comando (N)"
            aria-label="Novo comando"
          >
            <Plus size={16} strokeWidth={2} aria-hidden="true" />
          </button>

          {allowMarketplace && (
            <button
              type="button"
              className={`app__icon-btn${pluginUpdatesCount > 0 ? " app__icon-btn--has-update" : ""}`}
              onClick={() => setShowMarketplace(true)}
              title={
                pluginUpdatesCount > 0
                  ? `${pluginUpdatesCount} plugin${pluginUpdatesCount > 1 ? "s" : ""} com atualização disponível`
                  : "Marketplace de plugins"
              }
              aria-label={
                pluginUpdatesCount > 0
                  ? `${pluginUpdatesCount} plugins com atualização disponível`
                  : "Marketplace"
              }
            >
              <ShoppingBag size={15} strokeWidth={2} aria-hidden="true" />
              {pluginUpdatesCount > 0 && (
                <span className="app__icon-btn-badge" aria-hidden="true">
                  {pluginUpdatesCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            className={`app__icon-btn${updateVersion ? " app__icon-btn--has-update" : ""}`}
            onClick={() => setShowSettings(true)}
            title={
              updateVersion
                ? `Nova versão disponível - v${updateVersion}`
                : "Configurações (Ctrl+,)"
            }
            aria-label={
              updateVersion
                ? `Nova versão disponível: v${updateVersion}`
                : "Configurações"
            }
          >
            <Settings size={15} strokeWidth={2} aria-hidden="true" />
            {updateVersion && (
              <span className="app__icon-btn-badge" aria-hidden="true">!</span>
            )}
          </button>

          {allowFeedback && (
            <button
              type="button"
              className="app__icon-btn"
              onClick={() => setShowFeedback(true)}
              title="Enviar feedback"
              aria-label="Enviar feedback"
            >
              <MessageSquarePlus size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className={`app__icon-btn${tab === "history" ? " app__icon-btn--active" : ""}`}
            onClick={() => setTab(tab === "history" ? "all" : "history")}
            title="Histórico"
            aria-label="Histórico"
          >
            <History size={15} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ── Banner de atualização ── */}
      {updateVersion && (
        <div className="app__update-banner">
          <span>🎉 Nova versão <strong>{updateVersion}</strong> disponível.</span>
          <div className="app__update-actions">
            <button
              type="button"
              className="app__update-btn"
              onClick={handleInstallUpdate}
              disabled={updating}
            >
              {updating ? "Atualizando..." : "Atualizar agora"}
            </button>
            <button
              type="button"
              className="app__update-dismiss"
              onClick={() => setUpdateVersion(null)}
              aria-label="Fechar"
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ── Banner de Recuperação de Backup Automático ── */}
      {backupPrompt && (
        <div className="app__update-banner" style={{ background: "rgba(59, 130, 246, 0.15)", borderBottom: "1px solid rgba(59, 130, 246, 0.35)", color: "var(--color-fg, #fff)" }}>
          <span>
            💾 Detectamos um backup automático com <strong>{backupPrompt.backup_commands_count} comando(s)</strong> ({backupPrompt.destination_type}). Deseja restaurar?
          </span>
          <div className="app__update-actions">
            <button
              type="button"
              className="app__update-btn"
              onClick={handleRestoreFromPrompt}
              disabled={restoringBackup}
            >
              {restoringBackup ? "Restaurando..." : "Restaurar Comandos"}
            </button>
            <button
              type="button"
              className="app__update-dismiss"
              onClick={handleDismissBackupPrompt}
              title="Ignorar"
              aria-label="Ignorar"
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* ── Input de busca ── */}
      <div className="app__search">
        <span className="app__search-icon">⚡</span>
        <input
          ref={inputRef}
          type="text"
          className="app__search-input"
          placeholder="Digite um comando e pressione Enter..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (tab !== "system") setTab("all");
          }}
          onKeyDown={handleInputKeyDown}
          autoFocus
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      {/* ── Tabs ── */}
      <div className="app__tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`app__tab${tab === t.id ? " app__tab--active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Conteúdo ── */}
      <main ref={contentRef} className="app__content">
        {tab === "history" ? (
          <HistoryPanel
            history={history}
            onSelect={execute}
            onClear={clearHistory}
          />
        ) : tab === "system" ? (
          <SystemCommandList
            items={filteredSystemCommands}
            activeIndex={activeIndex}
            onSelect={(name) => execute(name)}
            emptyMessage={
              query
                ? `Nenhum utilitário encontrado para "${query}".`
                : "Nenhum utilitário do sistema disponível."
            }
          />
        ) : filtered.length === 0 ? (
          <div className="app__empty">
            {query
              ? `Nenhum resultado para "${query}".`
              : "Nenhum comando cadastrado. Clique em + para adicionar."}
          </div>
        ) : (
          <CommandList
            items={filtered}
            activeIndex={activeIndex}
            pluginIcons={pluginIcons}
            onSelect={execute}
            onToggleFavorite={async (name, current) => {
              try {
                await api.toggleFavorite({ name, favorite: !current });
                await reload();
                push(!current ? `"${name}" favoritado.` : `"${name}" desfavoritado.`, "success");
              } catch { push("Falha ao alterar favorito.", "error"); }
            }}
            onEdit={(name, entry) => setEditingCommand({ name, entry })}
            onDelete={async (name) => {
              try {
                const entry = commands[name];
                if (entry && entry.type === "plugin") {
                  const pluginPath = entry.path || name;
                  const normalized = pluginPath.toLowerCase().replace(/\\/g, "/");
                  const isProtected = normalized.includes("toolbox-plugins/plugins");

                  if (!isProtected) {
                    try {
                      await api.removePlugin(pluginPath);
                    } catch (err) {
                      console.warn("Falha ao apagar pasta do plugin:", err);
                    }
                  }
                }
                await api.deleteCommand(name);
                await reload();
                push(`"${name}" removido.`, "success");
              } catch { push("Falha ao remover comando.", "error"); }
            }}
          />
        )}
      </main>

      {/* ── Barra de Atalhos / Dicas de Ação (Action Hints) ── */}
      <footer className="app__action-hints" aria-label="Atalhos de teclado disponíveis">
        {(() => {
          const activeEntry = tab === "system" ? undefined : filtered[activeIndex]?.[1];
          const primaryLabel =
            tab === "system"
              ? "Abrir"
              : activeEntry?.type === "link"
              ? "Abrir link"
              : activeEntry?.type === "clipboard"
                ? "Copiar"
                : activeEntry?.type === "plugin"
                  ? "Abrir plugin"
                  : activeEntry?.type === "script"
                    ? "Executar"
                    : "Abrir";

          return (
            <>
              <div className="app__action-hint">
                <kbd className="app__kbd">↵ Enter</kbd>
                <span>{primaryLabel}</span>
              </div>
              {activeEntry?.type === "link" && (
                <div className="app__action-hint">
                  <kbd className="app__kbd">Ctrl + Enter</kbd>
                  <span>Copiar link</span>
                </div>
              )}
              {(!activeEntry || activeEntry.type === "application" || activeEntry.type === "script") && (
                <div className="app__action-hint">
                  <kbd className="app__kbd">Ctrl + Enter</kbd>
                  <span>Executar como Admin</span>
                </div>
              )}
              <div className="app__action-hint">
                <kbd className="app__kbd">Esc</kbd>
                <span>Fechar</span>
              </div>
            </>
          );
        })()}
      </footer>

      {/* ── Modais ── */}
      <AddCommandModal
        key={editingCommand ? `edit-${editingCommand.name}` : (showAdd ? "create" : "closed")}
        open={showAdd || Boolean(editingCommand)}
        mode={editingCommand ? "edit" : "create"}
        initialCommand={editingCommand ? {
          name: editingCommand.name,
          type: editingCommand.entry.type,
          url: editingCommand.entry.url,
          path: editingCommand.entry.path,
          args: editingCommand.entry.args,
          run_as_admin: editingCommand.entry.run_as_admin,
          script_type: editingCommand.entry.script_type,
          script_content: editingCommand.entry.script_content,
          text_content: editingCommand.entry.text_content,
          description: editingCommand.entry.description,
          icon: editingCommand.entry.icon ?? undefined,
          favorite: editingCommand.entry.favorite,
        } : undefined}
        onClose={() => { setShowAdd(false); setEditingCommand(null); }}
        onCreated={async (name) => { await reload(); push(`"${name}" criado.`, "success"); }}
        onUpdated={async (name) => { await reload(); push(`"${name}" atualizado.`, "success"); }}
        onOpenPluginFolder={openPluginFolder}
        onError={(m) => push(m, "error")}
        onInfo={(m) => push(m, "info")}
      />

      <SettingsModal
        open={showSettings}
        onClose={() => setShowSettings(false)}
        onImported={async () => { await reload(); push("Comandos importados.", "success"); }}
        onInfo={(m) => push(m, "info")}
        onError={(m) => push(m, "error")}
        onOpenDataDir={openDataDir}
        onOpenLogsDir={openLogsDir}
        updateVersion={updateVersion}
        onUpdateDetected={setUpdateVersion}
        onInstallUpdate={handleInstallUpdate}
        updating={updating}
        theme={theme}
        onThemeChange={setTheme}
        onOpenFeedback={() => { if (allowFeedback) setShowFeedback(true); }}
        policy={policy}
        onClearHistory={clearHistory}
        enableSystemCommands={enableSystemCommands}
        onToggleEnableSystemCommands={handleToggleEnableSystemCommands}
        onSystemCommandsRefreshed={async () => {
          if (enableSystemCommands) {
            try {
              const list = await api.listSystemCommands();
              if (Array.isArray(list)) setSystemCommands(list);
            } catch (e) {
              console.warn("Falha ao recarregar comandos do sistema:", e);
            }
          }
        }}
      />

      <FeedbackModal
        open={showFeedback && allowFeedback}
        onClose={() => setShowFeedback(false)}
        onSuccess={(m) => push(m, "success")}
        onError={(m) => push(m, "error")}
      />
 
      <MarketplaceModal
        open={showMarketplace && allowMarketplace}
        onClose={() => {
          setShowMarketplace(false);
          checkPluginUpdates();
        }}
        onPluginInstalled={async () => {
          await reload();
          checkPluginUpdates();
        }}
        onPluginRemoved={async () => {
          await reload();
          checkPluginUpdates();
        }}
        onInfo={(m) => push(m, "info")}
        onError={(m) => push(m, "error")}
      />
 
      {/* ── Toasts ── */}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.kind}`}>{t.message}</div>
        ))}
      </div>
    </div>
  );
}
