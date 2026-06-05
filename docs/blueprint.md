# ContextPilot Blueprint

## 1. Product Summary

ContextPilot is a local-first desktop app that helps developers monitor AI coding sessions, understand context-window pressure, and continue work with minimal loss of project knowledge.

Core goals:

- Detect active and historical Codex sessions automatically
- Track context usage, token usage, session health, and session age
- Trigger summaries before context becomes risky
- Generate concise continuation prompts
- Keep all data local with zero API keys and no cloud dependency

## 2. Complete Folder Structure

```text
ContextPilot/
├── .gitignore
├── apps/
│   └── desktop/
│       ├── index.html
│       ├── package.json
│       ├── src/
│       │   ├── components/
│       │   ├── features/
│       │   ├── hooks/
│       │   ├── lib/
│       │   ├── pages/
│       │   ├── server/
│       │   ├── services/
│       │   └── stores/
│       ├── src-tauri/
│       │   ├── build.rs
│       │   ├── Cargo.toml
│       │   ├── tauri.conf.json
│       │   └── src/
│       │       ├── commands/
│       │       ├── database/
│       │       ├── events/
│       │       ├── integration/
│       │       ├── tray/
│       │       └── watchers/
│       ├── tsconfig.json
│       └── vite.config.ts
├── database/
│   ├── migrations/
│   └── schema/
├── docs/
├── packages/
│   └── shared/
│       └── src/
├── package.json
├── pnpm-workspace.yaml
├── README.md
└── tsconfig.base.json
```

## 3. Architecture Diagram

```mermaid
flowchart TD
  U[User] --> T[Tauri Desktop App]
  T --> A[Local Hono API]
  A --> S[Service Layer]
  S --> R[Repository Layer]
  R --> D[(SQLite)]
  T --> I[Codex Integration Layer]
  I --> C[Codex CLI]
  I --> F[Session Files]
  I --> L[Usage Files]
  I --> G[Logs]
  I --> E[Event Bus]
  E --> T
```

## 4. SQLite Schema

### sessions

- `id` - text primary key
- `name` - display name
- `context_usage` - integer percent
- `input_tokens` - integer
- `output_tokens` - integer
- `cached_tokens` - integer
- `total_tokens` - integer
- `message_count` - integer
- `status` - text enum: active, warning, summarized, archived
- `health_score` - integer 0-100
- `created_at` - unix ms
- `updated_at` - unix ms

### usage_history

- `id`
- `session_id`
- `context_usage`
- `input_tokens`
- `output_tokens`
- `cached_tokens`
- `total_tokens`
- `created_at`

### recommendations

- `id`
- `session_id`
- `level` - info, warning, critical
- `message`
- `created_at`

### session_summaries

- `id`
- `session_id`
- `summary`
- `continuation_prompt`
- `important_files`
- `pending_tasks`
- `created_at`

### notifications

- `id`
- `session_id`
- `type`
- `message`
- `is_read`
- `created_at`

### application_settings

- `id`
- `key`
- `value`
- `updated_at`

## 5. Drizzle Models

The starter schema should live in `database/schema/index.ts` and export:

- `sessions`
- `usageHistory`
- `recommendations`
- `sessionSummaries`
- `notifications`
- `applicationSettings`
- `sessionRelations`

Implementation notes:

- Use `sqliteTable` and `relations`
- Store timestamps as unix milliseconds for easy sorting
- Keep token and context counters as integers
- Add indexes for `session_id`, `status`, and `updated_at`

## 6. Hono Routes

The local API should expose a small internal surface:

- `GET /api/health`
- `GET /api/sessions`
- `GET /api/sessions/:id`
- `GET /api/sessions/:id/history`
- `GET /api/sessions/:id/summary`
- `POST /api/sessions/:id/summary`
- `GET /api/recommendations`
- `GET /api/notifications`
- `POST /api/notifications/:id/read`
- `GET /api/settings`
- `POST /api/settings`

Internal-only route behavior:

- Return local database data only
- Never call external services
- Never expose secrets

## 7. Service Layer

Suggested services:

- `SessionService` - session discovery and lifecycle
- `HealthService` - health score calculation
- `UsageService` - token and context aggregation
- `RecommendationService` - summary and alert generation
- `SummaryService` - session summary generation
- `ContinuationService` - continuation prompt creation
- `NotificationService` - desktop, tray, and in-app notifications
- `SettingsService` - local app preferences
- `SearchService` - local FTS5 query support

## 8. Repository Layer

Suggested repositories:

- `SessionRepository`
- `UsageHistoryRepository`
- `RecommendationRepository`
- `SummaryRepository`
- `NotificationRepository`
- `SettingsRepository`

Repository rules:

- All DB access goes through repositories
- Repositories stay thin and testable
- Services handle orchestration and business rules

## 9. Event System

Event names:

- `SessionCreated`
- `SessionUpdated`
- `SessionDeleted`
- `TokenUpdated`
- `ContextUpdated`
- `HealthChanged`
- `RecommendationCreated`
- `SummaryGenerated`
- `NotificationTriggered`

Event flow:

1. Watcher detects a file or session state change
2. Parser normalizes the payload
3. Repository persists the new data
4. Event bus publishes the domain event
5. UI and tray subscribers refresh the visible state

## 10. Tray System

Tray behavior:

- macOS menu bar support
- Windows system tray support
- Real-time context indicator
- Quick actions for dashboard, current session, notifications, and quit

Tray menu items:

- Open Dashboard
- Current Session
- Health Status
- Notifications
- Quit

## 11. Codex Integration Layer

Responsibilities:

- Detect Codex CLI availability
- Run login flow with the official CLI only
- Discover session and usage files
- Watch logs and state files in real time
- Normalize discovered data into local domain records
- Emit events when anything changes

Login flow:

1. Detect `codex` on PATH
2. If missing, show install guidance
3. Launch `codex login` or `codex --login`
4. Wait for browser auth completion
5. Verify authenticated status
6. Start background monitoring automatically

## 12. Log Watcher Implementation

Recommended Rust building blocks:

- `notify` crate for file watching
- `tokio` for async orchestration
- `tracing` for structured logs

Normalization pipeline:

```text
file change -> parse -> normalize -> persist -> publish event
```

Watch targets:

- session files
- usage files
- state files
- logs

## 13. Summary Engine

Summary output should include:

- Project name
- Tech stack
- Architecture
- Completed work
- Pending work
- Known issues
- Important files
- Recent decisions
- Current priorities
- Next actions

Continuation prompt output should be:

- short
- token efficient
- portable across Codex, GPT-5, Claude Code, Cursor, and Cline

## 14. UI Design System

Reference style:

- Raycast
- Vercel Analytics
- Grafana
- Datadog

Design principles:

- dark-mode default
- dense but readable
- fast scanning
- developer-focused
- minimal motion
- clear hierarchy

Primary dashboard widgets:

- session table
- token analytics charts
- health score cards
- recommendations feed
- notification center

## 15. Testing Strategy

Recommended test layers:

- unit tests for health scoring
- repository tests against SQLite
- service tests for summary and recommendation generation
- integration tests for Codex file parsing
- UI component tests for dashboard states
- packaging smoke tests on macOS and Windows

Critical scenarios:

- login succeeds after `codex login`
- session discovery works with existing history
- warning thresholds trigger at the right percentages
- summaries generate before critical context exhaustion
- tray menu reflects live session state

## 16. Build Instructions

Suggested local workflow:

1. Install Node.js, Rust, pnpm, and Tauri prerequisites
2. Install dependencies
3. Run the frontend and Tauri shell in development mode
4. Verify local API and SQLite initialization
5. Run tests
6. Package for the target OS

## 17. macOS Packaging

Target:

- `.dmg`

Checklist:

- set bundle identifier
- sign and notarize if shipping publicly
- verify menu bar behavior
- verify file permissions for local monitoring

## 18. Windows Packaging

Target:

- `.msi`

Checklist:

- verify tray icon behavior
- verify autostart option if added later
- verify local file watching on Windows paths
- verify installer permissions and firewall prompts

## 19. Production Deployment Guide

Deployment model:

- local-only desktop distribution
- no backend services
- no cloud infrastructure
- all user data stays on device

Operational concerns:

- app startup under 2 seconds
- low memory footprint
- resilient file watching
- safe handling of missing session files
- graceful degradation when Codex is not installed

## 20. Success Criteria

The app is successful when a user can:

1. Install the app
2. Click "Sign in with ChatGPT"
3. Complete Codex login
4. Automatically discover sessions
5. View context health and token usage
6. Receive summary recommendations
7. Generate a continuation prompt
8. Continue working without manual configuration or cloud setup
