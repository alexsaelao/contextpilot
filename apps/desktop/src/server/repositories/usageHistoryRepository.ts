import type Database from "better-sqlite3";
import type { UsagePoint } from "@contextpilot/shared";
import type { UsageHistoryRow } from "./types";

export class UsageHistoryRepository {
  constructor(private readonly db: Database.Database) {}

  list(): UsagePoint[] {
    const rows = this.db
      .prepare("SELECT * FROM usage_history ORDER BY created_at DESC")
      .all() as UsageHistoryRow[];

    return rows.map((row) => this.toDomain(row));
  }

  listBySession(sessionId: string): UsagePoint[] {
    const rows = this.db
      .prepare(
        "SELECT * FROM usage_history WHERE session_id = ? ORDER BY created_at ASC",
      )
      .all(sessionId) as UsageHistoryRow[];

    return rows.map((row) => this.toDomain(row));
  }

  upsert(point: UsagePoint): void {
    this.db
      .prepare(
        `
        INSERT INTO usage_history (
          id, session_id, context_usage, input_tokens, output_tokens,
          cached_tokens, total_tokens, created_at
        ) VALUES (
          @id, @session_id, @context_usage, @input_tokens, @output_tokens,
          @cached_tokens, @total_tokens, @created_at
        )
        ON CONFLICT(id) DO UPDATE SET
          session_id = excluded.session_id,
          context_usage = excluded.context_usage,
          input_tokens = excluded.input_tokens,
          output_tokens = excluded.output_tokens,
          cached_tokens = excluded.cached_tokens,
          total_tokens = excluded.total_tokens,
          created_at = excluded.created_at
      `,
      )
      .run(this.toRow(point));
  }

  private toDomain(row: UsageHistoryRow): UsagePoint {
    return {
      id: row.id,
      sessionId: row.session_id,
      contextUsage: row.context_usage,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      cachedTokens: row.cached_tokens,
      totalTokens: row.total_tokens,
      createdAt: row.created_at,
    };
  }

  private toRow(point: UsagePoint) {
    return {
      id: point.id,
      session_id: point.sessionId,
      context_usage: point.contextUsage,
      input_tokens: point.inputTokens,
      output_tokens: point.outputTokens,
      cached_tokens: point.cachedTokens,
      total_tokens: point.totalTokens,
      created_at: point.createdAt,
    };
  }
}
