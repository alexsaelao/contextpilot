import { relations } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    contextUsage: integer("context_usage").notNull().default(0),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cachedTokens: integer("cached_tokens").notNull().default(0),
    totalTokens: integer("total_tokens").notNull().default(0),
    messageCount: integer("message_count").notNull().default(0),
    status: text("status").notNull().default("active"),
    healthScore: integer("health_score").notNull().default(100),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
    updatedAt: integer("updated_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    statusIdx: index("sessions_status_idx").on(table.status),
    updatedAtIdx: index("sessions_updated_at_idx").on(table.updatedAt),
  }),
);

export const usageHistory = sqliteTable(
  "usage_history",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    contextUsage: integer("context_usage").notNull(),
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    cachedTokens: integer("cached_tokens").notNull(),
    totalTokens: integer("total_tokens").notNull(),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    sessionIdx: index("usage_history_session_idx").on(table.sessionId),
    createdAtIdx: index("usage_history_created_at_idx").on(table.createdAt),
  }),
);

export const recommendations = sqliteTable(
  "recommendations",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    level: text("level").notNull(),
    message: text("message").notNull(),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    sessionIdx: index("recommendations_session_idx").on(table.sessionId),
    levelIdx: index("recommendations_level_idx").on(table.level),
  }),
);

export const sessionSummaries = sqliteTable(
  "session_summaries",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    summary: text("summary").notNull(),
    continuationPrompt: text("continuation_prompt").notNull(),
    importantFiles: text("important_files").notNull().default("[]"),
    pendingTasks: text("pending_tasks").notNull().default("[]"),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    sessionIdx: index("session_summaries_session_idx").on(table.sessionId),
  }),
);

export const notifications = sqliteTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id")
      .notNull()
      .references(() => sessions.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    message: text("message").notNull(),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    sessionIdx: index("notifications_session_idx").on(table.sessionId),
    isReadIdx: index("notifications_is_read_idx").on(table.isRead),
  }),
);

export const applicationSettings = sqliteTable(
  "application_settings",
  {
    id: text("id").primaryKey(),
    key: text("key").notNull().unique(),
    value: text("value").notNull(),
    updatedAt: integer("updated_at", { mode: "number" }).notNull(),
  },
  (table) => ({
    keyIdx: index("application_settings_key_idx").on(table.key),
  }),
);

export const sessionRelations = relations(sessions, ({ many }) => ({
  usageHistory: many(usageHistory),
  recommendations: many(recommendations),
  summaries: many(sessionSummaries),
  notifications: many(notifications),
}));
