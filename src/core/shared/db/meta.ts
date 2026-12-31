import { eq } from "drizzle-orm";
import { db } from "./client";
import { meta } from "./schema";

export async function getMeta(key: LocalMeta["key"]): Promise<string | null> {
  const rows = await db.select().from(meta).where(eq(meta.key, key)).limit(1);
  return rows[0]?.value ?? null;
}

export async function setMeta(key: LocalMeta["key"], value: string): Promise<void> {
  await db
    .insert(meta)
    .values({ key, value })
    .onConflictDoUpdate({ target: meta.key, set: { value } });
}
