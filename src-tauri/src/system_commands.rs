use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use crate::db::DatabaseManager;
use tauri::State;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SystemCommandItem {
    pub name: String,
    pub path: String,
    pub description: Option<String>,
    pub is_elevated_required: bool,
}

/// Separa linha de comando em (nome_do_executável, argumentos_opcionais)
pub fn split_command_line(input: &str) -> (String, Option<String>) {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return (String::new(), None);
    }

    if trimmed.starts_with('"') {
        if let Some(end_quote) = trimmed[1..].find('"') {
            let cmd = trimmed[1..=end_quote].to_string();
            let remainder = trimmed[end_quote + 2..].trim();
            let args = if remainder.is_empty() {
                None
            } else {
                Some(remainder.to_string())
            };
            return (cmd, args);
        }
    }

    let mut parts = trimmed.splitn(2, char::is_whitespace);
    let cmd = parts.next().unwrap_or("").to_string();
    let args = parts
        .next()
        .map(|s| s.trim())
        .filter(|s| !s.is_empty())
        .map(|s| s.to_string());
    (cmd, args)
}

/// Identifica se um utilitário do sistema tradicionalmente requer privilégios elevados
pub fn is_known_elevated_utility(name: &str) -> bool {
    let lower = name.to_lowercase();
    let base = lower
        .trim_end_matches(".exe")
        .trim_end_matches(".msc")
        .trim_end_matches(".cpl");
    matches!(
        base,
        "regedit"
            | "regedt32"
            | "devmgmt"
            | "compmgmt"
            | "diskmgmt"
            | "secpol"
            | "gpedit"
            | "eventvwr"
            | "cleanmgr"
            | "dfrgui"
            | "services"
            | "resmon"
            | "perfmon"
            | "taskmgr"
            | "taskschd"
            | "wf"
            | "netsh"
            | "sfc"
            | "chkdsk"
            | "diskpart"
            | "powershell_ise"
    )
}

/// Descreve de forma amigável o tipo do utilitário do Windows
pub fn describe_system_command(name: &str, ext: &str) -> String {
    let lower = name.to_lowercase();
    let base = lower.trim_end_matches(".exe").trim_end_matches(".msc").trim_end_matches(".cpl");

    match ext {
        "msc" => format!("Console de Gerenciamento do Windows ({})", base),
        "cpl" => format!("Item do Painel de Controle ({})", base),
        "cmd" | "bat" => format!("Script de Comando do Sistema ({})", base),
        "ps1" => format!("Script PowerShell do Sistema ({})", base),
        _ => match base {
            "wt" => "Windows Terminal".to_string(),
            "cmd" => "Prompt de Comando".to_string(),
            "powershell" | "pwsh" => "PowerShell".to_string(),
            "calc" => "Calculadora do Windows".to_string(),
            "notepad" => "Bloco de Notas".to_string(),
            "mspaint" => "Paint".to_string(),
            "explorer" => "Explorador de Arquivos".to_string(),
            "regedit" => "Editor do Registro".to_string(),
            "taskmgr" => "Gerenciador de Tarefas".to_string(),
            "control" => "Painel de Controle".to_string(),
            "mstsc" => "Conexão de Área de Trabalho Remota".to_string(),
            "dxdiag" => "Ferramenta de Diagnóstico do DirectX".to_string(),
            "msconfig" => "Configuração do Sistema".to_string(),
            "services" => "Serviços do Windows".to_string(),
            "devmgmt" => "Gerenciador de Dispositivos".to_string(),
            "diskmgmt" => "Gerenciamento de Disco".to_string(),
            "eventvwr" => "Visualizador de Eventos".to_string(),
            "perfmon" => "Monitor de Desempenho".to_string(),
            "resmon" => "Monitor de Recursos".to_string(),
            _ => "Utilitário do Sistema".to_string(),
        },
    }
}

/// Catálogo curado de utilitários essenciais nativos do Windows (`.cpl`, `.msc` e ferramentas).
pub fn get_windows_builtin_commands() -> Vec<SystemCommandItem> {
    let essentials = [
        // Painel de Controle (.cpl)
        ("ncpa.cpl", "ncpa.cpl", "Conexões de Rede", false),
        ("sysdm.cpl", "sysdm.cpl", "Propriedades do Sistema", false),
        ("appwiz.cpl", "appwiz.cpl", "Programas e Recursos", false),
        ("inetcpl.cpl", "inetcpl.cpl", "Opções da Internet", false),
        ("firewall.cpl", "firewall.cpl", "Firewall do Windows", false),
        ("powercfg.cpl", "powercfg.cpl", "Opções de Energia", false),
        ("timedate.cpl", "timedate.cpl", "Data e Hora", false),
        ("intl.cpl", "intl.cpl", "Região e Idioma", false),
        ("main.cpl", "main.cpl", "Propriedades do Mouse", false),
        ("mmsys.cpl", "mmsys.cpl", "Configurações de Som", false),
        ("desk.cpl", "desk.cpl", "Configurações de Vídeo", false),
        // Consoles de Gerenciamento (.msc)
        ("services.msc", "services.msc", "Serviços do Windows", true),
        ("devmgmt.msc", "devmgmt.msc", "Gerenciador de Dispositivos", true),
        ("diskmgmt.msc", "diskmgmt.msc", "Gerenciamento de Disco", true),
        ("eventvwr.msc", "eventvwr.msc", "Visualizador de Eventos", true),
        ("compmgmt.msc", "compmgmt.msc", "Gerenciamento do Computador", true),
        ("perfmon.msc", "perfmon.msc", "Monitor de Desempenho", true),
        ("taskschd.msc", "taskschd.msc", "Agendador de Tarefas", true),
        ("wf.msc", "wf.msc", "Firewall com Segurança Avançada", true),
        ("certmgr.msc", "certmgr.msc", "Gerenciador de Certificados", false),
        // Utilitários Nativos
        ("regedit", "regedit.exe", "Editor do Registro", true),
        ("taskmgr", "taskmgr.exe", "Gerenciador de Tarefas", true),
        ("msconfig", "msconfig.exe", "Configuração do Sistema", true),
        ("resmon", "resmon.exe", "Monitor de Recursos", true),
        ("cleanmgr", "cleanmgr.exe", "Limpeza de Disco", true),
        ("mstsc", "mstsc.exe", "Conexão de Área de Trabalho Remota", false),
        ("dxdiag", "dxdiag.exe", "Diagnóstico do DirectX", false),
        ("wt", "wt.exe", "Windows Terminal", false),
        ("cmd", "cmd.exe", "Prompt de Comando", false),
        ("powershell", "powershell.exe", "Windows PowerShell", false),
        ("pwsh", "pwsh.exe", "PowerShell Core", false),
        ("explorer", "explorer.exe", "Explorador de Arquivos", false),
        ("control", "control.exe", "Painel de Controle", false),
        ("calc", "calc.exe", "Calculadora do Windows", false),
        ("notepad", "notepad.exe", "Bloco de Notas", false),
        ("mspaint", "mspaint.exe", "Paint", false),
    ];

    essentials
        .iter()
        .map(|(name, path, desc, elevated)| SystemCommandItem {
            name: name.to_string(),
            path: path.to_string(),
            description: Some(desc.to_string()),
            is_elevated_required: *elevated,
        })
        .collect()
}

/// Catálogo curado de utilitários nativos para Linux.
pub fn get_linux_candidate_commands() -> Vec<(&'static str, &'static str)> {
    vec![
        ("gnome-control-center", "Configurações do Sistema"),
        ("systemsettings", "Configurações do Sistema (KDE)"),
        ("xfce4-settings-manager", "Configurações do Sistema (XFCE)"),
        ("nm-connection-editor", "Conexões de Rede"),
        ("pavucontrol", "Controle de Volume e Áudio"),
        ("blueman-manager", "Gerenciador de Bluetooth"),
        ("gnome-disks", "Utilitário de Discos"),
        ("gnome-system-monitor", "Monitor do Sistema"),
        ("baobab", "Analisador de Uso de Disco"),
        ("nautilus", "Gerenciador de Arquivos (GNOME)"),
        ("dolphin", "Gerenciador de Arquivos (KDE)"),
        ("thunar", "Gerenciador de Arquivos (XFCE)"),
        ("htop", "Monitor de Processos no Terminal"),
        ("btop", "Monitor de Recursos no Terminal"),
    ]
}

fn is_executable_file(path: &Path) -> bool {
    if !path.is_file() {
        return false;
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        if let Ok(meta) = path.metadata() {
            return meta.permissions().mode() & 0o111 != 0;
        }
        return false;
    }
    #[cfg(not(unix))]
    {
        true
    }
}

/// Filtra comandos candidatos mantendo apenas executáveis existentes nos diretórios informados.
pub fn filter_commands_in_path(
    candidates: &[(&str, &str)],
    path_dirs: &[PathBuf],
) -> Vec<SystemCommandItem> {
    let mut items = Vec::new();
    for (name, desc) in candidates {
        for dir in path_dirs {
            let candidate = dir.join(name);
            if is_executable_file(&candidate) {
                items.push(SystemCommandItem {
                    name: (*name).to_string(),
                    path: candidate.to_string_lossy().to_string(),
                    description: Some((*desc).to_string()),
                    is_elevated_required: false,
                });
                break;
            }
        }
    }
    items
}

/// Lista de utilitários essenciais nativos do sistema operacional atual.
#[cfg(windows)]
pub fn get_builtin_system_commands() -> Vec<SystemCommandItem> {
    let mut search_dirs: Vec<PathBuf> = std::env::var_os("PATH")
        .map(|v| std::env::split_paths(&v).collect())
        .unwrap_or_default();
    if let Some(sys_root) = std::env::var_os("SystemRoot") {
        search_dirs.push(PathBuf::from(sys_root).join("System32"));
    }

    let builtins = get_windows_builtin_commands();
    let available: Vec<SystemCommandItem> = builtins
        .iter()
        .filter(|item| {
            search_dirs.iter().any(|dir| dir.join(&item.path).is_file())
        })
        .cloned()
        .collect();

    if available.is_empty() {
        builtins
    } else {
        available
    }
}

#[cfg(not(windows))]
pub fn get_builtin_system_commands() -> Vec<SystemCommandItem> {
    let path_dirs: Vec<PathBuf> = std::env::var_os("PATH")
        .map(|v| std::env::split_paths(&v).collect())
        .unwrap_or_default();
    let candidates = get_linux_candidate_commands();
    filter_commands_in_path(&candidates, &path_dirs)
}

/// Lê aplicativos registrados na chave App Paths do Registro do Windows
#[cfg(windows)]
pub fn scan_registry_app_paths() -> Vec<SystemCommandItem> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;

    let mut items = Vec::new();
    let hives = [
        (HKEY_LOCAL_MACHINE, r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths"),
        (HKEY_CURRENT_USER, r"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths"),
    ];

    for (hive, subkey) in hives {
        let root = RegKey::predef(hive);
        let app_paths_key = match root.open_subkey(subkey) {
            Ok(k) => k,
            Err(_) => continue,
        };

        for key_name in app_paths_key.enum_keys().flatten() {
            let key = match app_paths_key.open_subkey(&key_name) {
                Ok(k) => k,
                Err(_) => continue,
            };

            let default_val: String = match key.get_value("") {
                Ok(v) => v,
                Err(_) => continue,
            };

            let raw_path = default_val.trim().trim_matches('"');
            if raw_path.is_empty() {
                continue;
            }

            let path_obj = Path::new(raw_path);
            let name = key_name
                .trim_end_matches(".exe")
                .trim_end_matches(".EXE")
                .to_string();

            if name.is_empty() {
                continue;
            }

            let is_elevated = is_known_elevated_utility(&name);
            let desc = format!("Aplicativo do Sistema ({})", name);

            items.push(SystemCommandItem {
                name,
                path: path_obj.to_string_lossy().to_string(),
                description: Some(desc),
                is_elevated_required: is_elevated,
            });
        }
    }

    items
}

#[cfg(not(windows))]
pub fn scan_registry_app_paths() -> Vec<SystemCommandItem> {
    Vec::new()
}

/// Varre atalhos do Menu Iniciar (.lnk)
pub fn scan_start_menu_shortcuts() -> Vec<SystemCommandItem> {
    let mut items = Vec::new();
    let mut dirs = Vec::new();

    if let Some(app_data) = std::env::var_os("APPDATA") {
        dirs.push(PathBuf::from(app_data).join(r"Microsoft\Windows\Start Menu\Programs"));
    }

    if let Some(prog_data) = std::env::var_os("ProgramData") {
        dirs.push(PathBuf::from(prog_data).join(r"Microsoft\Windows\Start Menu\Programs"));
    }

    for base_dir in dirs {
        if !base_dir.is_dir() {
            continue;
        }

        let mut stack = vec![base_dir];
        while let Some(current_dir) = stack.pop() {
            let entries = match std::fs::read_dir(&current_dir) {
                Ok(e) => e,
                Err(_) => continue,
            };

            for entry in entries.flatten() {
                let path = entry.path();
                if path.is_dir() {
                    stack.push(path);
                } else if path.is_file() {
                    if let Some(ext) = path.extension().and_then(|s| s.to_str()) {
                        if ext.eq_ignore_ascii_case("lnk") {
                            if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                                let stem_clean = stem.trim().to_string();
                                if !stem_clean.is_empty() && !stem_clean.starts_with("Uninstall") {
                                    items.push(SystemCommandItem {
                                        name: stem_clean.clone(),
                                        path: path.to_string_lossy().to_string(),
                                        description: Some(format!("Atalho do Menu Iniciar ({})", stem_clean)),
                                        is_elevated_required: false,
                                    });
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    items
}

/// Varre diretórios de execução do WindowsApps (aliases leves)
pub fn scan_windows_apps_aliases() -> Vec<SystemCommandItem> {
    let mut items = Vec::new();
    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
        let win_apps = PathBuf::from(local_app_data)
            .join("Microsoft")
            .join("WindowsApps");

        if win_apps.is_dir() {
            if let Ok(entries) = std::fs::read_dir(win_apps) {
                for entry in entries.flatten() {
                    let path = entry.path();
                    if path.is_file() {
                        if let Some(ext) = path.extension().and_then(|s| s.to_str()) {
                            if ext.eq_ignore_ascii_case("exe") {
                                if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
                                    let stem_clean = stem.to_string();
                                    items.push(SystemCommandItem {
                                        name: stem_clean.clone(),
                                        path: path.to_string_lossy().to_string(),
                                        description: Some(format!("Aplicativo Windows ({})", stem_clean)),
                                        is_elevated_required: false,
                                    });
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    items
}

/// Executa a varredura nativa e otimizada combinando todas as fontes ultrarrápidas
pub fn scan_optimized_system_commands() -> Vec<SystemCommandItem> {
    let mut command_map: BTreeMap<String, SystemCommandItem> = BTreeMap::new();

    // 1. Utilitários Essenciais Built-in (Maior confiabilidade)
    for item in get_builtin_system_commands() {
        command_map.insert(item.name.to_lowercase(), item);
    }

    #[cfg(windows)]
    {
        // 2. Registro do Windows (App Paths)
        for item in scan_registry_app_paths() {
            let key = item.name.to_lowercase();
            command_map.entry(key).or_insert(item);
        }

        // 3. WindowsApps Execution Aliases (wt, winget, python, etc.)
        for item in scan_windows_apps_aliases() {
            let key = item.name.to_lowercase();
            command_map.entry(key).or_insert(item);
        }

        // 4. Atalhos do Menu Iniciar
        for item in scan_start_menu_shortcuts() {
            let key = item.name.to_lowercase();
            command_map.entry(key).or_insert(item);
        }
    }

    command_map.into_values().collect()
}

/// Tenta resolver dinamicamente um comando informado pelo usuário
pub fn resolve_system_command(query: &str) -> Option<(PathBuf, Option<String>)> {
    let (cmd_name, args) = split_command_line(query);
    if cmd_name.is_empty() {
        return None;
    }

    let p = Path::new(&cmd_name);
    if p.is_absolute() && p.exists() {
        return Some((p.to_path_buf(), args));
    }

    // Procura no PATH se disponível
    if let Some(path_var) = std::env::var_os("PATH") {
        for dir in std::env::split_paths(&path_var) {
            let candidate = dir.join(&cmd_name);
            if candidate.is_file() {
                return Some((candidate, args));
            }
            let candidate_exe = dir.join(format!("{}.exe", cmd_name));
            if candidate_exe.is_file() {
                return Some((candidate_exe, args));
            }
        }
    }

    #[cfg(windows)]
    if let Some(sys_root) = std::env::var_os("SystemRoot") {
        let sys32 = PathBuf::from(sys_root).join("System32");
        let candidate = sys32.join(&cmd_name);
        if candidate.is_file() {
            return Some((candidate, args));
        }
        let candidate_exe = sys32.join(format!("{}.exe", cmd_name));
        if candidate_exe.is_file() {
            return Some((candidate_exe, args));
        }
    }

    None
}

/// Retorna apenas o catálogo curado de comandos nativos do sistema operacional atual (aba "Sistema").
#[tauri::command]
pub fn list_builtin_system_commands() -> Vec<SystemCommandItem> {
    get_builtin_system_commands()
}

/// Consulta os comandos do sistema a partir do banco de dados SQLite central
#[tauri::command]
pub fn list_system_commands(
    db: State<'_, DatabaseManager>,
) -> Result<Vec<SystemCommandItem>, String> {
    let list = db.get_cached_system_commands()?;
    if list.is_empty() {
        // Se o banco estiver vazio na primeira chamada, executa o scan e persiste
        let scanned = scan_optimized_system_commands();
        let _ = db.save_system_commands(&scanned);
        Ok(scanned)
    } else {
        Ok(list)
    }
}

/// Dispara a reindexação em background dos comandos do sistema e atualiza o SQLite
#[tauri::command]
pub async fn refresh_system_commands(
    db: State<'_, DatabaseManager>,
) -> Result<usize, String> {
    let db_clone = (*db).clone();
    tauri::async_runtime::spawn_blocking(move || {
        let items = scan_optimized_system_commands();
        db_clone.save_system_commands(&items)?;
        Ok(items.len())
    })
    .await
    .map_err(|e| e.to_string())?
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_split_command_line_simple() {
        let (cmd, args) = split_command_line("ping 8.8.8.8");
        assert_eq!(cmd, "ping");
        assert_eq!(args, Some("8.8.8.8".to_string()));
    }

    #[test]
    fn test_split_command_line_no_args() {
        let (cmd, args) = split_command_line("   wt   ");
        assert_eq!(cmd, "wt");
        assert_eq!(args, None);
    }

    #[test]
    fn test_split_command_line_with_quotes() {
        let (cmd, args) = split_command_line(r#""C:\Program Files\App\test.exe" --debug -v"#);
        assert_eq!(cmd, r#"C:\Program Files\App\test.exe"#);
        assert_eq!(args, Some("--debug -v".to_string()));
    }

    #[test]
    fn test_is_known_elevated_utility() {
        assert!(is_known_elevated_utility("regedit"));
        assert!(is_known_elevated_utility("regedit.exe"));
        assert!(is_known_elevated_utility("services.msc"));
        assert!(is_known_elevated_utility("devmgmt.msc"));
        assert!(is_known_elevated_utility("taskschd.msc"));
        assert!(is_known_elevated_utility("wf.msc"));
        assert!(!is_known_elevated_utility("notepad"));
        assert!(!is_known_elevated_utility("calc"));
        assert!(!is_known_elevated_utility("ncpa.cpl"));
    }

    #[test]
    fn test_describe_system_command() {
        assert_eq!(describe_system_command("wt", "exe"), "Windows Terminal");
        assert_eq!(describe_system_command("notepad", "exe"), "Bloco de Notas");
        assert_eq!(
            describe_system_command("services", "msc"),
            "Console de Gerenciamento do Windows (services)"
        );
    }

    #[test]
    fn test_builtin_system_commands() {
        let builtins = get_windows_builtin_commands();
        assert!(!builtins.is_empty());
        assert!(builtins.iter().any(|item| item.name == "ncpa.cpl" && item.description.as_deref() == Some("Conexões de Rede")));
        assert!(builtins.iter().any(|item| item.name == "sysdm.cpl"));
        assert!(builtins.iter().any(|item| item.name == "services.msc" && item.is_elevated_required));
        assert!(builtins.iter().any(|item| item.name == "taskschd.msc" && item.is_elevated_required));
        assert!(builtins.iter().any(|item| item.name == "wf.msc" && item.is_elevated_required));
        assert!(builtins.iter().any(|item| item.name == "certmgr.msc"));
        assert!(builtins.iter().any(|item| item.name == "notepad"));
        assert!(builtins.iter().any(|item| item.name == "calc"));
        assert!(builtins.iter().any(|item| item.name == "wt"));
        assert!(builtins.iter().any(|item| item.name == "regedit" && item.is_elevated_required));
        assert!(builtins.iter().all(|item| item.description.as_deref().map(|d| !d.is_empty()).unwrap_or(false)));
    }

    #[test]
    fn test_filter_linux_commands_in_path() {
        let tmp = std::env::temp_dir().join(format!("tb_sys_cmd_test_{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&tmp);
        std::fs::create_dir_all(&tmp).unwrap();

        let ok_bin = tmp.join("htop");
        std::fs::write(&ok_bin, "#!/bin/sh\n").unwrap();
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let mut perms = std::fs::metadata(&ok_bin).unwrap().permissions();
            perms.set_mode(0o755);
            std::fs::set_permissions(&ok_bin, perms).unwrap();

            let non_exec = tmp.join("pavucontrol");
            std::fs::write(&non_exec, "not executable").unwrap();
            let mut ne_perms = std::fs::metadata(&non_exec).unwrap().permissions();
            ne_perms.set_mode(0o644);
            std::fs::set_permissions(&non_exec, ne_perms).unwrap();
        }

        let candidates = [
            ("htop", "Monitor de Processos no Terminal"),
            ("pavucontrol", "Controle de Volume"),
            ("inexistente-xyz", "Não existe"),
        ];
        let found = filter_commands_in_path(&candidates, &[tmp.clone()]);
        assert_eq!(found.len(), if cfg!(unix) { 1 } else { 2 });
        assert_eq!(found[0].name, "htop");
        assert_eq!(found[0].description.as_deref(), Some("Monitor de Processos no Terminal"));
        assert!(!found[0].is_elevated_required);

        let _ = std::fs::remove_dir_all(&tmp);
    }

    #[test]
    fn test_scan_optimized_system_commands() {
        let items = scan_optimized_system_commands();
        #[cfg(windows)]
        assert!(items.iter().any(|item| item.name.to_lowercase() == "notepad"));
        #[cfg(not(windows))]
        assert!(!items.iter().any(|item| item.name.to_lowercase() == "notepad"));
    }
}
