use crate::integration;

#[tauri::command]
pub fn ping() -> &'static str {
    "ok"
}

#[tauri::command]
pub fn detect_codex_cli() -> integration::CodexCliStatus {
    integration::detect_codex_cli()
}

#[tauri::command]
pub fn get_codex_status() -> integration::CodexCliStatus {
    integration::detect_codex_cli()
}

#[tauri::command]
pub fn get_codex_snapshot() -> integration::CodexDiscoverySnapshot {
    integration::discover_snapshot()
}

#[tauri::command]
pub fn start_codex_login() -> Result<integration::CodexLoginLaunch, String> {
    integration::launch_codex_login()
}

#[tauri::command]
pub fn start_codex_monitoring(app: tauri::AppHandle) -> Result<(), String> {
    integration::ensure_monitoring(app)
}

