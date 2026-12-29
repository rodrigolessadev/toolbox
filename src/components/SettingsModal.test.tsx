import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SettingsModal } from "./SettingsModal";
import { api } from "../lib/api";

vi.mock("@tauri-apps/api/app", () => ({
  getVersion: vi.fn().mockResolvedValue("1.38.0"),
}));

vi.mock("../lib/api", () => ({
  api: {
    getDataDir: vi.fn().mockResolvedValue("/home/user/.local/share/com.toolbox.desktop"),
    getPluginsDir: vi.fn().mockResolvedValue("/home/user/.local/share/com.toolbox.desktop/plugins"),
    getLogsDir: vi.fn().mockResolvedValue("/home/user/.local/share/com.toolbox.desktop/logs"),
    getTheme: vi.fn().mockResolvedValue("dark"),
    checkRuntimeStatus: vi.fn().mockResolvedValue({ name: "python", available: true, version: "3.12.9", is_embedded: true }),
    getBackupStatus: vi.fn().mockResolvedValue({
      enabled: true,
      backup_path: "/home/user/.toolbox_backup",
      destination_type: "Local",
      backup_exists: false,
      backup_commands_count: 0,
    }),
    clearHistory: vi.fn().mockResolvedValue(undefined),
    clearLocalCache: vi.fn().mockResolvedValue(1),
    checkUpdate: vi.fn(),
    setTheme: vi.fn(),
    openPath: vi.fn(),
    getBackupDir: vi.fn(),
    triggerManualBackup: vi.fn(),
    restoreFromAutoBackup: vi.fn(),
    exportCommands: vi.fn(),
    importCommands: vi.fn(),
    refreshSystemCommands: vi.fn(),
  },
}));

describe("SettingsModal — Privacidade & Política Corporativa (#199)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exibe seção Privacidade & Dados e limpa histórico/cache após confirmação", async () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);
    const onClearHistory = vi.fn().mockResolvedValue(undefined);
    const onInfo = vi.fn();

    render(
      <SettingsModal
        open
        onClose={vi.fn()}
        onClearHistory={onClearHistory}
        onInfo={onInfo}
      />
    );

    expect(await screen.findByText(/Privacidade & Dados/i)).toBeInTheDocument();
    expect(screen.getByText(/retenção automática de 7 dias/i)).toBeInTheDocument();

    const clearBtn = screen.getByRole("button", { name: /Limpar histórico e cache local/i });
    fireEvent.click(clearBtn);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();
      expect(onClearHistory).toHaveBeenCalledTimes(1);
      expect(api.clearLocalCache).toHaveBeenCalledTimes(1);
    });

    confirmSpy.mockRestore();
  });

  it("desabilita controles e mostra aviso quando bloqueado por política corporativa", async () => {
    render(
      <SettingsModal
        open
        onClose={vi.fn()}
        policy={{
          allow_marketplace: false,
          allowed_plugins: [],
          allow_auto_update: false,
          allow_feedback: false,
          require_plugin_sha256: true,
          source: "file",
        }}
      />
    );

    const warnings = await screen.findAllByText(/Gerenciado por política corporativa/i);
    expect(warnings.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole("button", { name: /Enviar Feedback/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Desabilitado/i })).toBeDisabled();
  });
});
