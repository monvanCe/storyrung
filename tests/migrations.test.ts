import { migrations } from "@/core/shared/db/migrations";

// Node'un yerleşik SQLite'ı ile migration SQL'inin gerçekten çalıştığını doğrular.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require("node:sqlite") as typeof import("node:sqlite");

it("migration'lar boş veritabanına uygulanır ve tüm tabloları oluşturur", () => {
  const database = new DatabaseSync(":memory:");
  migrations.forEach((sql) => database.exec(sql));
  const tables = database
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
    .all()
    .map((row) => (row as { name: string }).name);
  expect(tables).toEqual([
    "book_progress",
    "chapter_progress",
    "chapters",
    "meta",
    "outbox",
    "series",
    "stories",
    "user_words",
  ]);
});
