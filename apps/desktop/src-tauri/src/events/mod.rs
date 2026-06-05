use serde::Serialize;
use tauri::{AppHandle, Emitter};

pub const CODEX_SNAPSHOT_EVENT: &str = "contextpilot://codex-snapshot";
pub const CODEX_STATUS_EVENT: &str = "contextpilot://codex-status";
pub const TRAY_ACTION_EVENT: &str = "contextpilot://tray-action";

pub fn emit<T: Serialize>(app: &AppHandle, event: &str, payload: T) {
    let _ = app.emit(event, payload);
}
