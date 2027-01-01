// Hikaye ve seri kartlarının ortak alanları.
export function itemParts(item: LibraryItem): {
  id: string;
  title: string;
  level: CefrLevel;
  genre: Genre;
  chapterCount: number;
  coverSeed: string;
} {
  const source = (item.story ?? item.series)!;
  return {
    id: source.id,
    title: source.title,
    level: source.level,
    genre: source.genre,
    chapterCount: source.chapterCount,
    coverSeed: source.coverSeed,
  };
}
