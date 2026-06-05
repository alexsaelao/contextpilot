import type Database from "better-sqlite3";
import type { RecommendationRecord } from "@contextpilot/shared";
import type { RecommendationRow } from "./types";

export class RecommendationRepository {
  constructor(private readonly db: Database.Database) {}

  list(): RecommendationRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM recommendations ORDER BY created_at DESC")
      .all() as RecommendationRow[];

    return rows.map((row) => this.toDomain(row));
  }

  listBySession(sessionId: string): RecommendationRecord[] {
    const rows = this.db
      .prepare(
        "SELECT * FROM recommendations WHERE session_id = ? ORDER BY created_at DESC",
      )
      .all(sessionId) as RecommendationRow[];

    return rows.map((row) => this.toDomain(row));
  }

  upsert(recommendation: RecommendationRecord): void {
    this.db
      .prepare(
        `
        INSERT INTO recommendations (id, session_id, level, message, created_at)
        VALUES (@id, @session_id, @level, @message, @created_at)
        ON CONFLICT(id) DO UPDATE SET
          session_id = excluded.session_id,
          level = excluded.level,
          message = excluded.message,
          created_at = excluded.created_at
      `,
      )
      .run(this.toRow(recommendation));
  }

  private toDomain(row: RecommendationRow): RecommendationRecord {
    return {
      id: row.id,
      sessionId: row.session_id,
      level: row.level as RecommendationRecord["level"],
      message: row.message,
      createdAt: row.created_at,
    };
  }

  private toRow(recommendation: RecommendationRecord) {
    return {
      id: recommendation.id,
      session_id: recommendation.sessionId,
      level: recommendation.level,
      message: recommendation.message,
      created_at: recommendation.createdAt,
    };
  }
}

