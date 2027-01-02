// Seri ve çok bölümlü hikaye ekranının ortak görünümü; iki uç noktanın yanıtı buna çevrilir.
interface SeriesView {
  id: string;
  title: string;
  genre: Genre;
  level: CefrLevel;
  coverSeed: string;
  chapterCount: number;
  owner: ContentOwner;
  isSeries: boolean;
  status: SeriesSummary["status"];
  nextChapterAt: string | null;
  following: boolean;
  characterNames: string[];
  premise: string | null;
  chapters: ChapterSummary[];
}
