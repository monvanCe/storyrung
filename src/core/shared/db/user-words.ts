import { and, eq } from "drizzle-orm";
import { db } from "./client";
import { userWords } from "./schema";

export async function listUserWords(language: LanguageCode): Promise<UserWord[]> {
  const rows = await db.select().from(userWords).where(eq(userWords.language, language));
  return rows as UserWord[];
}

export async function getUserWord(language: LanguageCode, unitId: string): Promise<UserWord | null> {
  const rows = await db
    .select()
    .from(userWords)
    .where(and(eq(userWords.language, language), eq(userWords.unitId, unitId)))
    .limit(1);
  return (rows[0] as UserWord | undefined) ?? null;
}

export async function saveUserWord(word: UserWord): Promise<void> {
  await db
    .insert(userWords)
    .values(word)
    .onConflictDoUpdate({ target: [userWords.language, userWords.unitId], set: word });
}
