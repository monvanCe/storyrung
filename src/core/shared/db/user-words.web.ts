const words = new Map<string, UserWord>();

const keyOf = (language: LanguageCode, unitId: string) => `${language}:${unitId}`;

export async function listUserWords(language: LanguageCode): Promise<UserWord[]> {
  return [...words.values()].filter((word) => word.language === language);
}

export async function getUserWord(language: LanguageCode, unitId: string): Promise<UserWord | null> {
  return words.get(keyOf(language, unitId)) ?? null;
}

export async function saveUserWord(word: UserWord): Promise<void> {
  words.set(keyOf(word.language, word.unitId), word);
}
