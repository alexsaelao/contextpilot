import type Database from "better-sqlite3";
import type { NotificationRow } from "./types";

export interface NotificationRecord {
  id: string;
  sessionId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: number;
}

export class NotificationRepository {
  constructor(private readonly db: Database.Database) {}

  list(): NotificationRecord[] {
    const rows = this.db
      .prepare("SELECT * FROM notifications ORDER BY created_at DESC")
      .all() as NotificationRow[];

    return rows.map((row) => this.toDomain(row));
  }

  unreadCount(): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS count FROM notifications WHERE is_read = 0")
      .get() as { count: number };
    return row.count;
  }

  markAsRead(id: string): void {
    this.db
      .prepare("UPDATE notifications SET is_read = 1 WHERE id = ?")
      .run(id);
  }

  upsert(record: NotificationRecord): void {
    this.db
      .prepare(
        `
        INSERT INTO notifications (id, session_id, type, message, is_read, created_at)
        VALUES (@id, @session_id, @type, @message, @is_read, @created_at)
        ON CONFLICT(id) DO UPDATE SET
          session_id = excluded.session_id,
          type = excluded.type,
          message = excluded.message,
          is_read = excluded.is_read,
          created_at = excluded.created_at
      `,
      )
      .run(this.toRow(record));
  }

  private toDomain(row: NotificationRow): NotificationRecord {
    return {
      id: row.id,
      sessionId: row.session_id,
      type: row.type,
      message: row.message,
      isRead: row.is_read === 1,
      createdAt: row.created_at,
    };
  }

  private toRow(record: NotificationRecord) {
    return {
      id: record.id,
      session_id: record.sessionId,
      type: record.type,
      message: record.message,
      is_read: record.isRead ? 1 : 0,
      created_at: record.createdAt,
    };
  }
}

