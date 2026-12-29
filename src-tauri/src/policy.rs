//! Módulo de política corporativa opcional (`policy.json` ou variáveis de ambiente).
//!
//! Quando nenhum arquivo ou variável está configurado, todos os controles permanecem
//! permissivos (`true`) e sem restrição adicional de plugins.

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

fn default_true() -> bool {
    true
}

fn default_source() -> String {
    "default".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct AppPolicy {
    #[serde(default = "default_true")]
    pub allow_marketplace: bool,
    #[serde(default)]
    pub allowed_plugins: Vec<String>,
    #[serde(default = "default_true")]
    pub allow_auto_update: bool,
    #[serde(default = "default_true")]
    pub allow_feedback: bool,
    #[serde(default)]
    pub require_plugin_sha256: bool,
    #[serde(default = "default_source")]
    pub source: String,
}

impl Default for AppPolicy {
    fn default() -> Self {
        Self {
            allow_marketplace: true,
            allowed_plugins: Vec::new(),
            allow_auto_update: true,
            allow_feedback: true,
            require_plugin_sha256: false,
            source: default_source(),
        }
    }
}

impl AppPolicy {
    /// Normaliza IDs da allowlist (trim, lowercase, remove vazios/duplicados).
    pub fn normalize(mut self) -> Self {
        let mut normalized: Vec<String> = Vec::new();
        for item in self.allowed_plugins {
            let id = item.trim().to_ascii_lowercase();
            if !id.is_empty() && !normalized.contains(&id) {
                normalized.push(id);
            }
        }
        self.allowed_plugins = normalized;
        self
    }

    /// Indica se um plugin pode ser exibido/instalado sob esta política.
    pub fn is_plugin_allowed(&self, plugin_id: &str) -> bool {
        if !self.allow_marketplace {
            return false;
        }
        if self.allowed_plugins.is_empty() {
            return true;
        }
        let target = plugin_id.trim().to_ascii_lowercase();
        self.allowed_plugins.iter().any(|p| p == &target)
    }

    /// Indica se existe ao menos uma restrição corporativa ativa.
    #[allow(dead_code)]
    pub fn is_managed(&self) -> bool {
        !self.allow_marketplace
            || !self.allowed_plugins.is_empty()
            || !self.allow_auto_update
            || !self.allow_feedback
            || self.require_plugin_sha256
    }
}

fn parse_bool_env(val: &str) -> Option<bool> {
    match val.trim().to_ascii_lowercase().as_str() {
        "1" | "true" | "yes" | "sim" | "on" => Some(true),
        "0" | "false" | "no" | "nao" | "não" | "off" => Some(false),
        _ => None,
    }
}

pub fn parse_policy_json(raw: &str) -> Result<AppPolicy, String> {
    let parsed: AppPolicy =
        serde_json::from_str(raw).map_err(|e| format!("policy.json inválido: {e}"))?;
    Ok(parsed.normalize())
}

pub fn apply_env_overrides<F>(mut policy: AppPolicy, get_env: F) -> AppPolicy
where
    F: Fn(&str) -> Option<String>,
{
    let mut changed = false;

    if let Some(v) = get_env("TOOLBOX_ALLOW_MARKETPLACE").and_then(|s| parse_bool_env(&s)) {
        policy.allow_marketplace = v;
        changed = true;
    }
    if let Some(raw_list) = get_env("TOOLBOX_ALLOWED_PLUGINS") {
        policy.allowed_plugins = raw_list
            .split(',')
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .collect();
        changed = true;
    }
    if let Some(v) = get_env("TOOLBOX_ALLOW_AUTO_UPDATE").and_then(|s| parse_bool_env(&s)) {
        policy.allow_auto_update = v;
        changed = true;
    }
    if let Some(v) = get_env("TOOLBOX_ALLOW_FEEDBACK").and_then(|s| parse_bool_env(&s)) {
        policy.allow_feedback = v;
        changed = true;
    }
    if let Some(v) = get_env("TOOLBOX_REQUIRE_PLUGIN_SHA256").and_then(|s| parse_bool_env(&s)) {
        policy.require_plugin_sha256 = v;
        changed = true;
    }

    if changed {
        policy.source = "env".to_string();
    }

    policy.normalize()
}

fn candidate_policy_paths() -> Vec<PathBuf> {
    let mut paths = Vec::new();

    if let Ok(custom) = std::env::var("TOOLBOX_POLICY_PATH") {
        let trimmed = custom.trim();
        if !trimmed.is_empty() {
            paths.push(PathBuf::from(trimmed));
        }
    }

    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            paths.push(dir.join("policy.json"));
        }
    }

    #[cfg(windows)]
    if let Ok(program_data) = std::env::var("ProgramData") {
        paths.push(PathBuf::from(program_data).join("Toolbox").join("policy.json"));
    }

    #[cfg(not(windows))]
    {
        paths.push(PathBuf::from("/etc/toolbox/policy.json"));
    }

    paths
}

/// Carrega a política efetiva (arquivo opcional `policy.json` + overrides por env var).
pub fn load_policy() -> AppPolicy {
    let mut base = AppPolicy::default();

    for path in candidate_policy_paths() {
        if path.is_file() {
            match fs::read_to_string(&path) {
                Ok(raw) => match parse_policy_json(&raw) {
                    Ok(mut parsed) => {
                        parsed.source = "file".to_string();
                        base = parsed;
                        log::info!("Política corporativa carregada de {}", path.display());
                        break;
                    }
                    Err(e) => {
                        log::warn!("Falha ao interpretar {} ({e}). Ignorando arquivo.", path.display());
                    }
                },
                Err(e) => {
                    log::warn!("Falha ao ler {} ({e}).", path.display());
                }
            }
        }
    }

    apply_env_overrides(base, |k| std::env::var(k).ok())
}

#[tauri::command]
pub fn get_policy() -> AppPolicy {
    load_policy()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;

    #[test]
    fn test_default_policy_is_permissive() {
        let p = AppPolicy::default();
        assert!(p.allow_marketplace);
        assert!(p.allowed_plugins.is_empty());
        assert!(p.allow_auto_update);
        assert!(p.allow_feedback);
        assert!(!p.require_plugin_sha256);
        assert!(!p.is_managed());
        assert!(p.is_plugin_allowed("markdown-viewer"));
    }

    #[test]
    fn test_parse_partial_policy_json_and_allowlist() {
        let raw = r#"{
            "allow_auto_update": false,
            "allowed_plugins": [" Markdown-Viewer ", "stract-json", "markdown-viewer", ""]
        }"#;
        let p = parse_policy_json(raw).expect("JSON parcial deve ser válido");
        assert!(p.allow_marketplace);
        assert!(!p.allow_auto_update);
        assert!(p.allow_feedback);
        assert_eq!(p.allowed_plugins, vec!["markdown-viewer", "stract-json"]);
        assert!(p.is_plugin_allowed("MARKDOWN-VIEWER"));
        assert!(!p.is_plugin_allowed("office-viewer"));
        assert!(p.is_managed());
    }

    #[test]
    fn test_parse_invalid_policy_json() {
        assert!(parse_policy_json("{invalido").is_err());
    }

    #[test]
    fn test_apply_env_overrides() {
        let mut envs = HashMap::new();
        envs.insert("TOOLBOX_ALLOW_MARKETPLACE".to_string(), "false".to_string());
        envs.insert("TOOLBOX_ALLOW_FEEDBACK".to_string(), "0".to_string());
        envs.insert("TOOLBOX_REQUIRE_PLUGIN_SHA256".to_string(), "true".to_string());
        envs.insert("TOOLBOX_ALLOWED_PLUGINS".to_string(), "tarefas, temp-secret".to_string());

        let p = apply_env_overrides(AppPolicy::default(), |k| envs.get(k).cloned());
        assert!(!p.allow_marketplace);
        assert!(!p.allow_feedback);
        assert!(p.require_plugin_sha256);
        assert_eq!(p.allowed_plugins, vec!["tarefas", "temp-secret"]);
        assert_eq!(p.source, "env");
        // Mesmo na allowlist, se marketplace está desabilitado retorna false
        assert!(!p.is_plugin_allowed("tarefas"));
    }
}
