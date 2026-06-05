import type Database from "better-sqlite3";
import type { SessionRecord } from "@contextpilot/shared";
import type { SessionRow } from "./types";

export class SessionRepository {
  constructor(private readonly db: Database.Database) {}

  list(): SessionRecord[] {
    const rows = this.db
      .prepare(
        "SELECT * FROM sessions ORDER BY updated_at DESC, created_at DESC",
      )
      .all() as SessionRow[];

    return rows.map((row) => this.toDomain(row));
  }

  getById(id: string): SessionRecord | null {
    const row = this.db
      .prepare("SELECT * FROM sessions WHERE id = ?")
      .get(id) as SessionRow | undefined;

    return row ? this.toDomain(row) : null;
  }

  count(): number {
    const row = this.db.prepare("SELECT COUNT(*) as count FROM sessions").get() as {
      count: number;
    };
    return row.count;
  }

  upsert(session: SessionRecord): void {
    this.db
      .prepare(
        `
        INSERT INTO sessions (
          id, name, context_usage, input_tokens, output_tokens, cached_tokens,
          total_tokens, message_count, status, health_score, created_at, updated_at
        ) VALUES (
          @id, @name, @context_usage, @input_tokens, @output_tokens, @cached_tokens,
          @total_tokens, @message_count, @status, @health_score, @created_at, @updated_at
        )
        ON CONFLICT(id) DO UPDATE SET
          name = excluded.name,
          context_usage = excluded.context_usage,
          input_tokens = excluded.input_tokens,
          output_tokens = excluded.output_tokens,
          cached_tokens = excluded.cached_tokens,
          total_tokens = excluded.total_tokens,
          message_count = excluded.message_count,
          status = excluded.status,
          health_score = excluded.health_score,
          updated_at = excluded.updated_at
      `,
      )
      .run(this.toRow(session));
  }

  private toDomain(row: SessionRow): SessionRecord {
    return {
      id: row.id,
      name: row.name,
      contextUsage: row.context_usage,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      cachedTokens: row.cached_tokens,
      totalTokens: row.total_tokens,
      messageCount: row.message_count,
      status: row.status as SessionRecord["status"],
      healthScore: row.health_score,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private toRow(session: SessionRecord) {
    return {
      id: session.id,
      name: session.name,
      context_usage: session.contextUsage,
      input_tokens: session.inputTokens,
      output_tokens: session.outputTokens,
      cached_tokens: session.cachedTokens,
      total_tokens: session.totalTokens,
      message_count: session.messageCount,
      status: session.status,
      health_score: session.healthScore,
      created_at: session.createdAt,
      updated_at: session.updatedAt,
    };
  }
}

