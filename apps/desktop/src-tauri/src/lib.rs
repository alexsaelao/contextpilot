#![deny(clippy::all, clippy::pedantic)]

pub mod commands;
pub mod database;
pub mod events;
pub mod integration;
pub mod tray;
pub mod watchers;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            let app_handle = app.handle().clone();
            crate::tray::install(&app_handle)?;
            crate::integration::ensure_monitoring(app_handle)?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::ping,
            commands::detect_codex_cli,
            commands::get_codex_status,
            commands::get_codex_snapshot,
            commands::start_codex_login,
            commands::start_codex_monitoring
        ])
        .run(tauri::generate_context!())
        .expect("failed to run ContextPilot");
}
