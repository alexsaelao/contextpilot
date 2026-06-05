import type Database from "better-sqlite3";
import type { SettingRow } from "./types";

export class SettingsRepository {
  constructor(private readonly db: Database.Database) {}

  getAll(): Record<string, string> {
    const rows = this.db
      .prepare("SELECT * FROM application_settings ORDER BY key ASC")
      .all() as SettingRow[];

    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  }

  get(key: string): string | null {
    const row = this.db
      .prepare("SELECT value FROM application_settings WHERE key = ?")
      .get(key) as { value: string } | undefined;

    return row ? row.value : null;
  }

  set(key: string, value: string): void {
    this.db
      .prepare(
        `
        INSERT INTO application_settings (id, key, value, updated_at)
        VALUES (@id, @key, @value, @updated_at)
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = excluded.updated_at
      `,
      )
      .run({
        id: `setting_${key}`,
        key,
        value,
        updated_at: Date.now(),
      });
  }
}

