import type Database from "better-sqlite3";
import type { SessionSummaryRecord } from "@contextpilot/shared";
import type { SummaryRow } from "./types";

export class SummaryRepository {
  constructor(private readonly db: Database.Database) {}

  latestBySession(sessionId: string): SessionSummaryRecord | null {
    const row = this.db
      .prepare(
        "SELECT * FROM session_summaries WHERE session_id = ? ORDER BY created_at DESC LIMIT 1",
      )
      .get(sessionId) as SummaryRow | undefined;

    return row ? this.toDomain(row) : null;
  }

  list(): SessionSummaryRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM session_summaries ORDER BY created_at DESC")
      .all() as SummaryRow[];

    return rows.map((row) => this.toDomain(row));
  }

  upsert(summary: SessionSummaryRecord): void {
    this.db
      .prepare(
        `
        INSERT INTO session_summaries (
          id, session_id, summary, continuation_prompt, important_files, pending_tasks, created_at
        ) VALUES (
          @id, @session_id, @summary, @continuation_prompt, @important_files, @pending_tasks, @created_at
        )
        ON CONFLICT(id) DO UPDATE SET
          session_id = excluded.session_id,
          summary = excluded.summary,
          continuation_prompt = excluded.continuation_prompt,
          important_files = excluded.important_files,
          pending_tasks = excluded.pending_tasks,
          created_at = excluded.created_at
      `,
      )
      .run(this.toRow(summary));
  }

  private toDomain(row: SummaryRow): SessionSummaryRecord {
    return {
      id: row.id,
      sessionId: row.session_id,
      summary: row.summary,
      continuationPrompt: row.continuation_prompt,
      importantFiles: row.important_files,
      pendingTasks: row.pending_tasks,
      createdAt: row.created_at,
    };
  }

  private toRow(summary: SessionSummaryRecord) {
    return {
      id: summary.id,
      session_id: summary.sessionId,
      summary: summary.summary,
      continuation_prompt: summary.continuationPrompt,
      important_files: summary.importantFiles,
      pending_tasks: summary.pendingTasks,
      created_at: summary.createdAt,
    };
  }
}

