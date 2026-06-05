use crate::integration;
use tauri::AppHandle;

pub fn start(app: AppHandle) -> Result<(), String> {
    integration::ensure_monitoring(app)
}

