import { index, integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const chapters = sqliteTable("chapters", {
  id: text("id").primaryKey(),
  storyId: text("story_id").notNull(),
  contentVersion: integer("content_version").notNull(),
  json: text("json").notNull(),
  downloadedAt: text("downloaded_at").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  language: text("language").notNull().default(""),
  glossLanguage: text("gloss_language").notNull(),
  etag: text("etag"),
});

export const stories = sqliteTable("stories", {
  id: text("id").primaryKey(),
  json: text("json").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const series = sqliteTable("series", {
  id: text("id").primaryKey(),
  json: text("json").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const userWords = sqliteTable(
  "user_words",
  {
    language: text("language").notNull(),
    unitId: text("unit_id").notNull(),
    unitType: text("unit_type").notNull(),
    text: text("text").notNull(),
    status: text("status").notNull(),
    encounters: integer("encounters").notNull().default(0),
    taps: integer("taps").notNull().default(0),
    manuallySet: integer("manually_set", { mode: "boolean" }).notNull().default(false),
    firstSeenAt: text("first_seen_at").notNull(),
    lastSeenAt: text("last_seen_at").notNull(),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.language, table.unitId] }),
    index("user_words_status_idx").on(table.language, table.status),
  ],
);

export const chapterProgress = sqliteTable("chapter_progress", {
  chapterId: text("chapter_id").primaryKey(),
  startedAt: text("started_at").notNull(),
  finishedAt: text("finished_at"),
  lastSentenceId: text("last_sentence_id"),
  tapCount: integer("tap_count").notNull().default(0),
  newWordTapCount: integer("new_word_tap_count").notNull().default(0),
  questionsCorrect: integer("questions_correct"),
  questionsTotal: integer("questions_total"),
  tappedUnitIds: text("tapped_unit_ids").notNull().default("[]"),
  updatedAt: text("updated_at").notNull(),
});

export const bookProgress = sqliteTable("book_progress", {
  storyId: text("story_id").primaryKey(),
  chaptersFinished: integer("chapters_finished").notNull().default(0),
  finishedAt: text("finished_at"),
  countsForLevel: integer("counts_for_level", { mode: "boolean" }).notNull().default(false),
  updatedAt: text("updated_at").notNull(),
});

export const outbox = sqliteTable(
  "outbox",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(),
    payload: text("payload").notNull(),
    occurredAt: text("occurred_at").notNull(),
    attempts: integer("attempts").notNull().default(0),
    lastError: text("last_error"),
  },
  (table) => [index("outbox_occurred_idx").on(table.occurredAt)],
);

export const meta = sqliteTable("meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
