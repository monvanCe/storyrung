import { getMeta, setMeta } from "@/core/shared/db";

// Daha önce çalışılan dillerin seviyesi cihazda kalır; dil seçiminde "ilerlemen kayıtlı" rozetini besler.
export async function saveKnownLevels(levels: Partial<Record<LanguageCode, CefrLevel>>): Promise<void> {
  await setMeta("levelsByLanguage", JSON.stringify(levels));
}

export async function readKnownLevels(): Promise<Partial<Record<LanguageCode, CefrLevel>>> {
  const raw = await getMeta("levelsByLanguage");
  return raw ? (JSON.parse(raw) as Partial<Record<LanguageCode, CefrLevel>>) : {};
}
