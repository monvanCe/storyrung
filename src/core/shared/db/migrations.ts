// Her eleman bir sürümdür; sırası değişmez, yeni değişiklik sona eklenir.
// Uygulanan sürüm SQLite'ın PRAGMA user_version değerinde tutulur.
export const migrations: string[] = [
  `
  CREATE TABLE chapters (
    id TEXT PRIMARY KEY NOT NULL,
    story_id TEXT NOT NULL,
    content_version INTEGER NOT NULL,
    json TEXT NOT NULL,
    downloaded_at TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    pinned INTEGER NOT NULL DEFAULT 0,
    gloss_language TEXT NOT NULL
  );
  CREATE TABLE stories (
    id TEXT PRIMARY KEY NOT NULL,
    json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE series (
    id TEXT PRIMARY KEY NOT NULL,
    json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE user_words (
    language TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    unit_type TEXT NOT NULL,
    text TEXT NOT NULL,
    status TEXT NOT NULL,
    encounters INTEGER NOT NULL DEFAULT 0,
    taps INTEGER NOT NULL DEFAULT 0,
    manually_set INTEGER NOT NULL DEFAULT 0,
    first_seen_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (language, unit_id)
  );
  CREATE INDEX user_words_status_idx ON user_words (language, status);
  CREATE TABLE chapter_progress (
    chapter_id TEXT PRIMARY KEY NOT NULL,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    last_sentence_id TEXT,
    tap_count INTEGER NOT NULL DEFAULT 0,
    new_word_tap_count INTEGER NOT NULL DEFAULT 0,
    questions_correct INTEGER,
    questions_total INTEGER,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE book_progress (
    story_id TEXT PRIMARY KEY NOT NULL,
    chapters_finished INTEGER NOT NULL DEFAULT 0,
    finished_at TEXT,
    counts_for_level INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE outbox (
    id TEXT PRIMARY KEY NOT NULL,
    type TEXT NOT NULL,
    payload TEXT NOT NULL,
    occurred_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT
  );
  CREATE INDEX outbox_occurred_idx ON outbox (occurred_at);
  CREATE TABLE meta (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  `,
  `
  ALTER TABLE chapters ADD COLUMN etag TEXT;
  `,
  `
  ALTER TABLE chapter_progress ADD COLUMN tapped_unit_ids TEXT NOT NULL DEFAULT '[]';
  `,
  `
  ALTER TABLE chapters ADD COLUMN language TEXT NOT NULL DEFAULT '';
  `,
];
