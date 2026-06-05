# ContextPilot

Local-first desktop app for monitoring AI coding sessions, tracking token usage, and generating concise handoff summaries.

## What this scaffold includes

- Product blueprint and architecture notes
- Local SQLite schema starter
- Drizzle model starter
- Tauri desktop shell scaffold
- Frontend app skeleton
- Shared types and health helpers

## Main promise

Monitor. Summarize. Continue.

## Repo map

- `apps/desktop` - Tauri desktop client
- `apps/desktop/src-tauri` - Rust shell, tray, watchers, and local integration
- `database/schema` - SQLite and Drizzle definitions
- `packages/shared` - shared types, constants, and utilities
- `docs` - product and implementation blueprint

## Status

This repository is intentionally started as a blueprint scaffold. The next step is to wire the desktop app, local API, and Codex integration together.

## Run locally

After installing dependencies:

- `pnpm dev` - start the Vite UI and local Hono API
- `pnpm build` - build the desktop frontend
- `pnpm check` - typecheck the desktop app

## Notes

- The current data flow uses local mock data plus a live local API surface so the dashboard can render immediately.
- SQLite schema bootstrap and migration starter files are included under `database/`.
- On startup, the app asks the Rust side for a Codex snapshot, syncs it into SQLite, and keeps watching for later changes via Tauri events.
