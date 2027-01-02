// Sunucudan gelen kayıtları yerelle birleştirir. Kelimede sunucu kazanır (sayaçları o toplar, elle seçileni o korur);
// yerelde daha yeni (henüz gönderilmemiş) değişiklik varsa ezilmez.
export function mergeWord(local: UserWord | null, server: UserWord): UserWord | null {
  if (local && local.updatedAt > server.updatedAt) return null;
  return server;
}

// Bölüm ilerlemesi: sunucu satırı yazılır; dokunulan birimler yerelde kalır, sunucuda boş olan alanlar yerelden tamamlanır.
export function mergeChapter(local: LocalChapterProgress | null, server: ChapterProgress): LocalChapterProgress | null {
  if (local && local.updatedAt > server.updatedAt) return null;
  return {
    ...server,
    lastSentenceId: server.lastSentenceId ?? local?.lastSentenceId ?? null,
    questionsCorrect: server.questionsCorrect ?? local?.questionsCorrect ?? null,
    questionsTotal: server.questionsTotal ?? local?.questionsTotal ?? null,
    tappedUnitIds: local?.tappedUnitIds ?? [],
  };
}

// Kitap ilerlemesi: bitirilen bölüm sayısı büyük olan kazanır (Kitaplık'taki kuralla aynı).
export function mergeBook(local: BookProgress | null, server: BookProgress): BookProgress | null {
  if (!local) return server;
  if (server.chaptersFinished <= local.chaptersFinished) return null;
  return { ...local, chaptersFinished: server.chaptersFinished, finishedAt: local.finishedAt ?? server.finishedAt, updatedAt: server.updatedAt };
}
