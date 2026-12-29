import { useEffect, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { RefreshCw } from "lucide-react";
import { api, AppPolicy, RuntimeInfo, BackupStatus } from "../lib/api";
import { Theme } from "../hooks/useTheme";

interface Props {
  open: boolean;
  onClose: () => void;
  onImported?: () => Promise<void> | void;
  onInfo?: (message: string) => void;
  onError?: (message: string) => void;
  onOpenDataDir?: () => Promise<void> | void;
  onOpenLogsDir?: () => Promise<void> | void;
  updateVersion?: string | null;
  onUpdateDetected?: (version: string) => void;
  onInstallUpdate?: () => Promise<void>;
  updating?: boolean;
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
  onOpenFeedback?: () => void;
  enableSystemCommands?: boolean;
  onToggleEnableSystemCommands?: (enabled: boolean) => void;
  onSystemCommandsRefreshed?: () => Promise<void> | void;
  policy?: AppPolicy | null;
  onClearHistory?: () => Promise<void> | void;
}

export function SettingsModal({
  open,
  onClose,
  onImported,
  onInfo,
  onError,
  onOpenDataDir,
  onOpenLogsDir,
  updateVersion,
  onUpdateDetected,
  onInstallUpdate,
  updating,
  theme: propTheme,
  onThemeChange,
  onOpenFeedback,
  enableSystemCommands,
  onToggleEnableSystemCommands,
  onSystemCommandsRefreshed,
  policy,
  onClearHistory,
}: Props) {
  const [theme, setTheme] = useState<Theme>(propTheme || "dark");

  useEffect(() => {
    if (propTheme) setTheme(propTheme);
  }, [propTheme]);
  const [dataDir, setDataDir] = useState<string>("");
  const [pluginsDir, setPluginsDir] = useState<string>("");
  const [logsDir, setLogsDir] = useState<string>("");
  const [appVersion, setAppVersion] = useState<string>("");
  const [pythonRuntime, setPythonRuntime] = useState<RuntimeInfo | null>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [working, setWorking] = useState(false);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [lastCheckedText, setLastCheckedText] = useState<string | null>(null);
  const [reindexingSystemCommands, setReindexingSystemCommands] = useState(false);
  const [clearingPrivacyData, setClearingPrivacyData] = useState(false);

  const allowAutoUpdate = policy?.allow_auto_update ?? true;
  const allowFeedback = policy?.allow_feedback ?? true;
  const allowMarketplace = policy?.allow_marketplace ?? true;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        setWorking(true);
        const [dd, pd, ld, t, v, py, bs] = await Promise.all([
          api.getDataDir(),
          api.getPluginsDir(),
          api.getLogsDir(),
          api.getTheme().catch(() => "dark"),
          getVersion().catch(() => "1.0.0"),
          api.checkRuntimeStatus("python").catch(() => null),
          api.getBackupStatus().catch(() => null),
        ]);
        if (cancelled) return;
        setDataDir(dd);
        setPluginsDir(pd);
        setLogsDir(ld);
        if (!propTheme && (t === "light" || t === "dark" || t === "system")) setTheme(t as Theme);
        setAppVersion(v);
        if (py) setPythonRuntime(py);
        if (bs) setBackupStatus(bs);
      } catch {
        if (!cancelled) onError?.("Falha ao carregar configurações.");
      } finally {
        if (!cancelled) setWorking(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, onError, propTheme]);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;

  const handleCheckUpdate = async () => {
    if (!allowAutoUpdate) {
      onInfo?.("Verificação de atualizações desabilitada por política corporativa.");
      return;
    }
    setCheckingUpdate(true);
    try {
      const res = await api.checkUpdate();
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      if (res.available && res.version) {
        onUpdateDetected?.(res.version);
        setLastCheckedText(`Nova versão encontrada às ${timeStr}`);
        onInfo?.(`Nova versão disponível: v${res.version}`);
      } else {
        setLastCheckedText(`Verificado às ${timeStr}`);
        if (res.body) {
          onInfo?.(res.body);
        } else {
          onInfo?.(`O Toolbox está atualizado na versão mais recente (v${res.current_version || appVersion || "1.0.0"}).`);
        }
      }
    } catch (e) {
      const errStr = e instanceof Error ? e.message : String(e);
      if (errStr.includes("None of the fallback platforms") || errStr.includes("linux-x86_64")) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        setLastCheckedText(`Verificado às ${timeStr}`);
        onInfo?.(`O Toolbox está na versão mais recente (v${appVersion || "1.0.0"}). No Linux, novas versões (.deb ou AppImage) são gerenciadas diretamente pela página de Releases.`);
      } else {
        onError?.(`Falha ao verificar atualizações: ${errStr}`);
      }
    } finally {
      setCheckingUpdate(false);
    }

  };

  const handleThemeChange = async (next: string) => {
    const nextTheme = next as Theme;
    setTheme(nextTheme);
    if (onThemeChange) {
      onThemeChange(nextTheme);
    }
    try {
      await api.setTheme(nextTheme);
      onInfo?.("Tema atualizado.");
    } catch {
      onError?.("Falha ao alterar tema.");
    }
  };

  const handleOpenDataDir = async () => {
    if (onOpenDataDir) await onOpenDataDir();
    else try { await api.openPath(dataDir); } catch { onError?.("Falha ao abrir pasta."); }
  };

  const handleOpenLogsDir = async () => {
    if (onOpenLogsDir) await onOpenLogsDir();
    else try { await api.openPath(logsDir); } catch { onError?.("Falha ao abrir pasta."); }
  };

  const handleTriggerBackup = async () => {
    setBackingUp(true);
    try {
      const res = await api.triggerManualBackup();
      setBackupStatus(res);
      onInfo?.("Backup realizado com sucesso!");
    } catch (err) {
      onError?.(`Falha ao gerar backup: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestoreBackup = async () => {
    if (!confirm("Deseja restaurar os comandos a partir do backup automático? Isso substituirá a lista atual.")) return;
    setRestoring(true);
    try {
      await api.restoreFromAutoBackup();
      await onImported?.();
      const res = await api.getBackupStatus();
      setBackupStatus(res);
      onInfo?.("Comandos restaurados com sucesso a partir do backup!");
    } catch (err) {
      onError?.(`Falha ao restaurar backup: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRestoring(false);
    }
  };

  const handleOpenBackupDir = async () => {
    try {
      const dir = await api.getBackupDir();
      await api.openPath(dir);
    } catch {
      onError?.("Falha ao abrir pasta de backup.");
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const json = await api.exportCommands();
      const blob = new Blob([json], { type: "application/json" });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href = url; a.download = "toolbox-commands.json";
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
      onInfo?.("Comandos exportados.");
    } catch { onError?.("Falha ao exportar."); }
    finally  { setExporting(false); }
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      await api.importCommands(await file.text());
      await onImported?.();
      onInfo?.("Comandos importados.");
      onClose();
    } catch (e) {
      onError?.("Falha ao importar: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setImporting(false);
      event.target.value = "";
    }
  };

  const handleRefreshSystemCommands = async () => {
    setReindexingSystemCommands(true);
    try {
      const count = await api.refreshSystemCommands();
      await onSystemCommandsRefreshed?.();
      onInfo?.(`${count} comandos do sistema indexados e salvos com sucesso.`);
    } catch (err) {
      onError?.(`Falha ao reindexar comandos do sistema: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setReindexingSystemCommands(false);
    }
  };

  const handleClearPrivacyData = async () => {
    if (!confirm("Deseja limpar o histórico de execução e o cache local do catálogo? Seus comandos cadastrados serão preservados.")) {
      return;
    }
    setClearingPrivacyData(true);
    try {
      await Promise.all([
        onClearHistory ? Promise.resolve(onClearHistory()) : api.clearHistory(),
        api.clearLocalCache().catch(() => 0),
      ]);
      onInfo?.("Histórico e cache local limpos com sucesso. Seus comandos cadastrados foram preservados.");
    } catch (err) {
      onError?.(`Falha ao limpar dados locais: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setClearingPrivacyData(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>

        <header className="modal__header">
          <h2>Configurações</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Fechar">✕</button>
        </header>

        <div className="modal__form">

          {/* Atualizações */}
          <section className="settings__section">
            <h3 className="settings__title">Atualizações do Sistema</h3>
            {!allowAutoUpdate ? (
              <div className="settings__row">
                <div className="settings__row-info">
                  <strong>Toolbox v{appVersion || "1.0.0"}</strong>
                  <span className="settings__path">
                    Gerenciado por política corporativa
                  </span>
                </div>
                <button
                  type="button"
                  className="settings__btn-verify"
                  disabled
                  title="Gerenciado por política corporativa"
                >
                  <RefreshCw size={13} />
                  <span>Desabilitado</span>
                </button>
              </div>
            ) : updateVersion ? (
              <div className="settings__update-row">
                <div className="settings__row-info">
                  <strong>Nova versão disponível: v{updateVersion}</strong>
                  <span className="settings__path">
                    Versão atual instalada: v{appVersion || "1.0.0"}
                    {lastCheckedText ? ` • ${lastCheckedText}` : ""}
                  </span>
                </div>
                <div className="settings__update-actions">
                  <button
                    type="button"
                    className="settings__btn-verify"
                    onClick={handleCheckUpdate}
                    disabled={checkingUpdate || updating}
                    title="Verificar novamente"
                  >
                    <RefreshCw size={13} className={checkingUpdate ? "spin" : ""} />
                    <span>{checkingUpdate ? "Verificando..." : "Verificar"}</span>
                  </button>
                  {onInstallUpdate && (
                    <button
                      type="button"
                      className="settings__update-btn"
                      onClick={onInstallUpdate}
                      disabled={updating || checkingUpdate}
                    >
                      {updating ? "Atualizando..." : "Atualizar agora"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="settings__row">
                <div className="settings__row-info">
                  <strong>Toolbox v{appVersion || "1.0.0"}</strong>
                  <span className="settings__path">
                    {lastCheckedText
                      ? `O aplicativo está atualizado • ${lastCheckedText}`
                      : "O aplicativo está atualizado."}
                  </span>
                </div>
                <button
                  type="button"
                  className="settings__btn-verify"
                  onClick={handleCheckUpdate}
                  disabled={checkingUpdate || working}
                  title="Verificar se há novas versões"
                >
                  <RefreshCw size={13} className={checkingUpdate ? "spin" : ""} />
                  <span>{checkingUpdate ? "Verificando..." : "Verificar"}</span>
                </button>
              </div>
            )}
          </section>

          {/* Aparência */}
          <section className="settings__section">
            <h3 className="settings__title">Aparência</h3>
            <div className="modal__field">
              <label className="modal__label">Tema</label>
              <select
                value={theme}
                onChange={(e) => handleThemeChange(e.target.value)}
                disabled={working}
              >
                <option value="dark">Escuro</option>
                <option value="light">Claro</option>
                <option value="system">Sistema</option>
              </select>
            </div>
          </section>

          {/* Ambiente de Execução (Runtimes) */}
          <section className="settings__section">
            <h3 className="settings__title">Ambiente de Execução (Runtimes)</h3>
            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Python</strong>
                <span className="settings__path">
                  {pythonRuntime?.available
                    ? `${pythonRuntime.version || "Disponível"} ${pythonRuntime.is_embedded ? "• Embutido no aplicativo" : "• Sistema operacional"}`
                    : "Não detectado no sistema"}
                </span>
              </div>
              <span
                style={{
                  fontSize: "12px",
                  padding: "3px 8px",
                  borderRadius: "4px",
                  background: pythonRuntime?.available
                    ? "var(--md-sys-color-success-container)"
                    : "var(--md-sys-color-error-container)",
                  color: pythonRuntime?.available
                    ? "var(--md-sys-color-on-success-container)"
                    : "var(--md-sys-color-on-error-container)",
                  fontWeight: 500,
                }}
              >
                {pythonRuntime?.available ? (pythonRuntime.is_embedded ? "Embutido" : "Sistema") : "Ausente"}
              </span>
            </div>
          </section>

          {/* Comandos do Sistema & PATH */}
          <section className="settings__section">
            <h3 className="settings__title">Comandos do Sistema & PATH</h3>
            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Descoberta Automática de Comandos (PATH / Windows)</strong>
                <span className="settings__desc" style={{ fontSize: "11px", color: "var(--md-sys-color-on-surface-variant, #888)" }}>
                  Permite buscar e executar dinamicamente utilitários e consoles do sistema (ex: wt, services.msc, calc, notepad).
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  className="settings__btn-action"
                  onClick={handleRefreshSystemCommands}
                  disabled={reindexingSystemCommands || !enableSystemCommands}
                  title="Reindexar comandos nativos e aplicativos do sistema"
                >
                  <RefreshCw size={12} className={reindexingSystemCommands ? "spin" : ""} />
                  <span>{reindexingSystemCommands ? "Indexando..." : "Reindexar Comandos"}</span>
                </button>
                <label className="checkbox-label" style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={enableSystemCommands ?? true}
                    onChange={(e) => onToggleEnableSystemCommands?.(e.target.checked)}
                    style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "var(--accent, #3b82f6)" }}
                  />
                </label>
              </div>
            </div>
          </section>

          {/* Pastas */}
          <section className="settings__section">
            <h3 className="settings__title">Pastas</h3>

            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Dados do aplicativo</strong>
                <code className="settings__path">{dataDir || "carregando..."}</code>
              </div>
              <button
                type="button"
                className="settings__btn-action"
                onClick={handleOpenDataDir}
                disabled={!dataDir}
                title="Abrir pasta de dados"
              >Abrir</button>
            </div>

            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Plugins</strong>
                <code className="settings__path">{pluginsDir || "carregando..."}</code>
              </div>
              <button
                type="button"
                className="settings__btn-action"
                onClick={async () => {
                  try { await api.openPath(pluginsDir); }
                  catch { onError?.("Falha ao abrir pasta de plugins."); }
                }}
                disabled={!pluginsDir}
                title="Abrir pasta de plugins"
              >Abrir</button>
            </div>

            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Logs</strong>
                <code className="settings__path">{logsDir || "carregando..."}</code>
              </div>
              <button
                type="button"
                className="settings__btn-action"
                onClick={handleOpenLogsDir}
                disabled={!logsDir}
                title="Abrir pasta de logs"
              >Abrir</button>
            </div>
          </section>

          {/* Backup & Sincronização Automática */}
          <section className="settings__section">
            <h3 className="settings__title">Backup & Sincronização Automática</h3>
            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Sincronização em Nuvem / Resiliente ({backupStatus?.destination_type || "Local"})</strong>
                <span className="settings__path" style={{ wordBreak: "break-all" }}>
                  Destino: {backupStatus?.backup_path || "Detectando diretório seguro..."}
                </span>
                <span className="settings__path" style={{ marginTop: "2px", opacity: 0.85 }}>
                  {backupStatus?.backup_exists && backupStatus.last_backup_time
                    ? `Último backup: ${new Date(Number(backupStatus.last_backup_time) * 1000).toLocaleString()} • ${backupStatus.backup_commands_count} comando(s) • ${Math.round((backupStatus.file_size_bytes || 0) / 1024)} KB`
                    : "Nenhum backup automático gerado ainda"}
                </span>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  className="settings__btn-action"
                  onClick={handleOpenBackupDir}
                  title="Abrir pasta onde os backups são armazenados"
                >
                  Abrir Pasta
                </button>
                <button
                  type="button"
                  className="settings__btn-action"
                  onClick={handleTriggerBackup}
                  disabled={backingUp}
                  title="Forçar gravação de um backup agora"
                >
                  {backingUp ? "Gravando..." : "Fazer Backup"}
                </button>
                <button
                  type="button"
                  className="settings__btn-action settings__btn-action--primary"
                  onClick={handleRestoreBackup}
                  disabled={restoring || !backupStatus?.backup_exists}
                  title="Restaurar comandos a partir do backup automático"
                >
                  {restoring ? "Restaurando..." : "Restaurar"}
                </button>
              </div>
            </div>

            <div className="settings__actions" style={{ marginTop: "8px" }}>
              <button type="button" onClick={handleExport} disabled={exporting}>
                {exporting ? "Exportando..." : "Exportar JSON Manual"}
              </button>
              <label className="settings__import">
                <input
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImport}
                  disabled={importing}
                />
                <span>{importing ? "Importando..." : "Importar JSON Manual"}</span>
              </label>
            </div>
            <small className="modal__hint">O backup automático grava uma cópia espelho sempre que comandos são salvos ou antes de atualizações.</small>
          </section>

          {/* Privacidade & Dados */}
          <section className="settings__section">
            <h3 className="settings__title">Privacidade &amp; Dados</h3>
            <div className="settings__row">
              <div className="settings__row-info">
                <strong>Armazenamento 100% local</strong>
                <span className="settings__desc" style={{ fontSize: "11px", color: "var(--md-sys-color-on-surface-variant, #888)" }}>
                  Banco local: <code>{dataDir ? `${dataDir.replace(/[\\/]$/, "")}/toolbox.db` : "toolbox.db"}</code>
                </span>
                <span className="settings__desc" style={{ fontSize: "11px", color: "var(--md-sys-color-on-surface-variant, #888)" }}>
                  Logs: <code>{logsDir || "logs/"}</code> (rotação diária, retenção automática de 7 dias)
                </span>
                <span className="settings__desc" style={{ fontSize: "11px", color: "var(--md-sys-color-on-surface-variant, #888)" }}>
                  Plugins: <code>{pluginsDir || "plugins/"}</code>{!allowMarketplace ? " • Gerenciado por política corporativa" : ""}
                </span>
              </div>
              <button
                type="button"
                className="settings__btn-action"
                onClick={handleClearPrivacyData}
                disabled={clearingPrivacyData}
                title="Limpa o histórico de execução e o cache do catálogo preservando comandos cadastrados"
              >
                {clearingPrivacyData ? "Limpando..." : "Limpar histórico e cache local"}
              </button>
            </div>
            <small className="modal__hint">
              Sem telemetria nem crash reporting automático. Comandos cadastrados e credenciais salvas não são apagados por esta ação.
            </small>
          </section>

          {/* Feedback */}
          <section className="settings__section">
            <h3 className="settings__title">Feedback & Sugestões</h3>
            <div className="settings__row">
              <div className="settings__row-info">
                <strong>
                  {allowFeedback
                    ? "Tem alguma sugestão ou encontrou um problema?"
                    : "Feedback desabilitado"}
                </strong>
                <span className="settings__desc" style={{ fontSize: "11px", color: "var(--md-sys-color-on-surface-variant, #888)" }}>
                  {allowFeedback
                    ? "Envie sua mensagem diretamente para a equipe de desenvolvimento."
                    : "Gerenciado por política corporativa"}
                </span>
              </div>
              <button
                type="button"
                className="settings__btn-action settings__btn-action--primary"
                disabled={!allowFeedback}
                onClick={() => {
                  if (!allowFeedback) return;
                  onClose();
                  onOpenFeedback?.();
                }}
                title={allowFeedback ? "Abrir formulário de feedback" : "Gerenciado por política corporativa"}
              >
                Enviar Feedback
              </button>
            </div>
          </section>

          <footer className="modal__footer">
            <button type="button" className="modal__btn" onClick={onClose}>Fechar</button>
          </footer>

        </div>
      </div>
    </div>
  );
}
