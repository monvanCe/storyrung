import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";
import * as schema from "./schema";
import { migrations } from "./migrations";

const sqlite = openDatabaseSync("storyrung.db", { enableChangeListener: true });

export const db = drizzle(sqlite, { schema });

export function runMigrations(): void {
  const row = sqlite.getFirstSync<{ user_version: number }>("PRAGMA user_version");
  const current = row?.user_version ?? 0;
  for (let version = current; version < migrations.length; version += 1) {
    sqlite.withTransactionSync(() => {
      sqlite.execSync(migrations[version]);
      sqlite.execSync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
