// Sunucu listesi ile yerel kelime durumlarını birleştirir: aynı kelimede yerel kayıt geçerlidir (çevrimdışı ve henüz gönderilmemiş değişiklikler).
export function mergeWords(server: UserWordListItem[], local: Map<string, UserWord>): UserWordListItem[] {
  const seen = new Set<string>();
  const merged = server.map((item) => {
    seen.add(item.unitId);
    const word = local.get(item.unitId);
    return word ? { ...item, status: word.status, encounters: word.encounters, lastSeenAt: word.lastSeenAt } : item;
  });
  local.forEach((word) => {
    if (seen.has(word.unitId)) return;
    merged.push({ unitId: word.unitId, unitType: word.unitType, text: word.text, status: word.status, encounters: word.encounters, lastSeenAt: word.lastSeenAt });
  });
  return merged;
}
