use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::env;
use std::fs;
use std::io::{BufRead, BufReader};
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::OnceLock;
use crate::events::{emit, CODEX_SNAPSHOT_EVENT, CODEX_STATUS_EVENT};
use tauri::AppHandle;
use notify::Watcher;

static MONITORING_STARTED: OnceLock<()> = OnceLock::new();

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexCliStatus {
    pub installed: bool,
    pub codex_cli_path: Option<String>,
    pub overall_status: String,
    pub auth_status: String,
    pub auth_summary: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexLoginLaunch {
    pub launched: bool,
    pub fallback_used: bool,
    pub command: String,
    pub pid: Option<u32>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexIndexedSession {
    pub id: String,
    pub thread_name: String,
    pub updated_at: String,
    pub shell_snapshot_count: usize,
    pub estimated_context_usage: u32,
    pub estimated_input_tokens: u32,
    pub estimated_output_tokens: u32,
    pub estimated_cached_tokens: u32,
    pub estimated_total_tokens: u32,
    pub estimated_message_count: u32,
    pub estimated_health_score: u32,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CodexDiscoverySnapshot {
    pub connection_state: String,
    pub codex_home: String,
    pub codex_cli_path: Option<String>,
    pub overall_status: String,
    pub auth_status: String,
    pub generated_at: String,
    pub sessions: Vec<CodexIndexedSession>,
    pub watched_paths: Vec<String>,
}

#[derive(Debug, Deserialize)]
struct SessionIndexEntry {
    id: String,
    thread_name: String,
    updated_at: String,
}

pub fn detect_codex_cli() -> CodexCliStatus {
    let codex_cli_path = find_codex_cli();
    let doctor = run_codex_doctor_json();
    let overall_status = doctor
        .as_ref()
        .and_then(|json| json.get("overallStatus"))
        .and_then(Value::as_str)
        .unwrap_or("unknown")
        .to_string();
    let auth_check = doctor
        .as_ref()
        .and_then(|json| json.get("checks"))
        .and_then(|checks| checks.get("auth.credentials"))
        .cloned();
    let auth_status = auth_check
        .as_ref()
        .and_then(|check| check.get("status"))
        .and_then(Value::as_str)
        .unwrap_or("unknown")
        .to_string();
    let auth_summary = auth_check
        .as_ref()
        .and_then(|check| check.get("summary"))
        .and_then(Value::as_str)
        .unwrap_or("Codex auth status unavailable")
        .to_string();

    CodexCliStatus {
        installed: codex_cli_path.is_some(),
        codex_cli_path: codex_cli_path.map(|path| path.to_string_lossy().to_string()),
        overall_status,
        auth_status,
        auth_summary,
    }
}

pub fn launch_codex_login() -> Result<CodexLoginLaunch, String> {
    let command = find_codex_cli()
        .ok_or_else(|| "Codex CLI not found on PATH".to_string())?;

    let primary = spawn_codex(&command, &["login"]);
    match primary {
        Ok(child) => Ok(CodexLoginLaunch {
            launched: true,
            fallback_used: false,
            command: "codex login".to_string(),
            pid: child.id(),
        }),
        Err(primary_error) => {
            let fallback = spawn_codex(&command, &["--login"]);
            fallback.map(|child| CodexLoginLaunch {
                launched: true,
                fallback_used: true,
                command: "codex --login".to_string(),
                pid: child.id(),
            })
            .map_err(|fallback_error| {
                format!(
                    "Could not start Codex login. primary: {primary_error}; fallback: {fallback_error}"
                )
            })
        }
    }
}

pub fn discover_snapshot() -> CodexDiscoverySnapshot {
    let codex_home = codex_home_dir();
    let status = detect_codex_cli();
    let entries = read_session_index(&codex_home);
    let snapshot_counts = count_shell_snapshots(&codex_home);
    let now = Utc::now();

    let sessions = entries
        .into_iter()
        .map(|entry| {
            let shell_snapshot_count = snapshot_counts
                .iter()
                .find(|(session_id, _)| session_id == &entry.id)
                .map(|(_, count)| *count)
                .unwrap_or(0);
            build_session(entry, shell_snapshot_count, now)
        })
        .collect::<Vec<_>>();

    CodexDiscoverySnapshot {
        connection_state: if status.installed && status.auth_status == "ok" {
            "connected".to_string()
        } else if status.installed {
            "connecting".to_string()
        } else {
            "disconnected".to_string()
        },
        codex_home: codex_home.to_string_lossy().to_string(),
        codex_cli_path: status.codex_cli_path,
        overall_status: status.overall_status,
        auth_status: status.auth_status,
        generated_at: now.to_rfc3339(),
        sessions,
        watched_paths: watched_paths(&codex_home)
            .into_iter()
            .map(|path| path.to_string_lossy().to_string())
            .collect(),
    }
}

pub fn ensure_monitoring(app: AppHandle) -> Result<(), String> {
    if MONITORING_STARTED.set(()).is_err() {
        return Ok(());
    }

    let codex_home = codex_home_dir();
    let watch_paths = watched_paths(&codex_home);
    let app_for_thread = app.clone();

    std::thread::spawn(move || {
        let emit_snapshot = |app: &AppHandle| {
            let snapshot = discover_snapshot();
            emit(app, CODEX_SNAPSHOT_EVENT, snapshot);
        };

        emit_snapshot(&app_for_thread);

        let (tx, rx) = std::sync::mpsc::channel();
        let mut watcher = match notify::recommended_watcher(move |result| {
            let _ = tx.send(result);
        }) {
            Ok(watcher) => watcher,
            Err(error) => {
                emit(
                    &app_for_thread,
                    CODEX_STATUS_EVENT,
                    CodexCliStatus {
                        installed: false,
                        codex_cli_path: None,
                        overall_status: "watcher_error".to_string(),
                        auth_status: "unknown".to_string(),
                        auth_summary: error.to_string(),
                    },
                );
                return;
            }
        };

        for path in &watch_paths {
            let recursive_mode = if path.is_dir() {
                notify::RecursiveMode::Recursive
            } else {
                notify::RecursiveMode::NonRecursive
            };

            if let Err(error) = watcher.watch(path, recursive_mode) {
                emit(
                    &app_for_thread,
                    CODEX_STATUS_EVENT,
                    CodexCliStatus {
                        installed: false,
                        codex_cli_path: None,
                        overall_status: "watch_error".to_string(),
                        auth_status: "unknown".to_string(),
                        auth_summary: format!("{path:?}: {error}"),
                    },
                );
            }
        }

        while rx.recv().is_ok() {
            emit_snapshot(&app_for_thread);
        }
    });

    Ok(())
}

fn spawn_codex(command: &Path, args: &[&str]) -> Result<std::process::Child, String> {
    Command::new(command)
        .args(args)
        .spawn()
        .map_err(|error| error.to_string())
}

fn run_codex_doctor_json() -> Option<Value> {
    let command = find_codex_cli()?;
    let output = Command::new(command).args(["doctor", "--json"]).output().ok()?;
    if !output.status.success() {
        return None;
    }

    serde_json::from_slice(&output.stdout).ok()
}

fn find_codex_cli() -> Option<PathBuf> {
    let binary_name = if cfg!(windows) { "codex.exe" } else { "codex" };
    env::var_os("PATH").and_then(|paths| {
        env::split_paths(&paths)
            .map(|path| path.join(binary_name))
            .find(|candidate| candidate.exists())
    }).or_else(|| {
        let app_path = PathBuf::from("/Applications/Codex.app/Contents/Resources/codex");
        if app_path.exists() {
            Some(app_path)
        } else {
            None
        }
    })
}

fn codex_home_dir() -> PathBuf {
    if let Ok(home) = env::var("CODEX_HOME") {
        return PathBuf::from(home);
    }

    env::var("HOME")
        .or_else(|_| env::var("USERPROFILE"))
        .map(PathBuf::from)
        .map(|home| home.join(".codex"))
        .unwrap_or_else(|_| PathBuf::from(".codex"))
}

fn watched_paths(codex_home: &Path) -> Vec<PathBuf> {
    vec![
        codex_home.join("session_index.jsonl"),
        codex_home.join("shell_snapshots"),
        codex_home.join("state_5.sqlite"),
        codex_home.join("logs_2.sqlite"),
    ]
}

fn read_session_index(codex_home: &Path) -> Vec<SessionIndexEntry> {
    let path = codex_home.join("session_index.jsonl");
    let file = match fs::File::open(path) {
        Ok(file) => file,
        Err(_) => return Vec::new(),
    };

    BufReader::new(file)
        .lines()
        .filter_map(|line| line.ok())
        .filter_map(|line| serde_json::from_str::<SessionIndexEntry>(&line).ok())
        .collect()
}

fn count_shell_snapshots(codex_home: &Path) -> Vec<(String, usize)> {
    let mut counts = Vec::new();
    let dir = codex_home.join("shell_snapshots");

    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }

            if let Some(file_name) = path.file_name().and_then(|value| value.to_str()) {
                if let Some((session_id, _)) = file_name.split_once('.') {
                    if let Some((_, count)) = counts.iter_mut().find(|(id, _)| id == session_id) {
                        *count += 1;
                    } else {
                        counts.push((session_id.to_string(), 1));
                    }
                }
            }
        }
    }

    counts
}

fn build_session(
    entry: SessionIndexEntry,
    shell_snapshot_count: usize,
    now: DateTime<Utc>,
) -> CodexIndexedSession {
    let parsed_updated_at = DateTime::parse_from_rfc3339(&entry.updated_at)
        .map(|value| value.with_timezone(&Utc))
        .unwrap_or(now);
    let age_minutes = (now - parsed_updated_at).num_minutes().max(0) as u32;
    let estimated_context_usage = (shell_snapshot_count as u32 * 18).saturating_add(age_minutes / 8).min(95);
    let estimated_total_tokens = 5_000 + (shell_snapshot_count as u32 * 2_100) + (age_minutes * 16);
    let estimated_input_tokens = (estimated_total_tokens as f32 * 0.55) as u32;
    let estimated_output_tokens = (estimated_total_tokens as f32 * 0.23) as u32;
    let estimated_cached_tokens = estimated_total_tokens
        .saturating_sub(estimated_input_tokens + estimated_output_tokens);
    let estimated_message_count = (shell_snapshot_count as u32 * 4).saturating_add((age_minutes / 12).max(1));
    let estimated_health_score = 100u32.saturating_sub(estimated_context_usage);

    CodexIndexedSession {
        id: entry.id,
        thread_name: entry.thread_name,
        updated_at: entry.updated_at,
        shell_snapshot_count,
        estimated_context_usage,
        estimated_input_tokens,
        estimated_output_tokens,
        estimated_cached_tokens,
        estimated_total_tokens,
        estimated_message_count,
        estimated_health_score,
    }
}
