import { mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { createDatabase } from "../../../../database/client";

const initSql = readFileSync(
  new URL("../../../../database/migrations/0001_init.sql", import.meta.url),
  "utf8",
);

export function openContextPilotDatabase(dbPath: string) {
  mkdirSync(dirname(dbPath), { recursive: true });
  const database = createDatabase(dbPath);
  database.exec(initSql);
  return database;
}
