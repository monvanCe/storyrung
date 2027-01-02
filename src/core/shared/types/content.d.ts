interface StoryCharacter {
  name: string;
  role: string;                           // "main", "friend" ya da serbest metin
  traits: string;
}

interface Category {
  id: string;
  slug: string;                           // "mystery", "british-classics"
  kind: "genre" | "collection";           // tür ya da derleme (ör. İngiliz edebiyatı klasikleri)
  title: LocalizedText;
  description: LocalizedText | null;
  language: LanguageCode;                 // içeriğin hedef dili
  genre: Genre | null;                    // kind "genre" ise hangi tür
  levels: CefrLevel[];                    // içerik bulunan seviyeler
  itemCount: number;
  coverSeed: string;
  order: number;                          // listede sıra
  isComingSoon: boolean;                  // ör. klasikler sonraki sürümde
  storyCount: number;                     // itemCount'un tek hikaye kısmı
  seriesCount: number;                    // itemCount'un seri kısmı
  notifyRequested: boolean;               // isComingSoon iken "Haber ver" istendi mi
}

interface Series {
  id: string;
  owner: ContentOwner;
  language: LanguageCode;                 // hikayenin dili (hedef dil)
  title: string;
  genre: Genre;
  level: CefrLevel;
  characters: StoryCharacter[];
  premise: string;
  categoryIds: string[];
  storyId: string;                        // v1'de her serinin tek bir Story kaydı vardır, bölümler ona eklenir
  chapterCount: number;
  isDaily: boolean;
  status: "active" | "paused" | "finished";
  coverSeed: string;
  createdAt: string;
}

interface Story {
  id: string;
  owner: ContentOwner;
  language: LanguageCode;                 // hikayenin dili (hedef dil)
  seriesId: string | null;
  title: string;
  genre: Genre;
  level: CefrLevel;
  length: StoryLength;
  categoryIds: string[];
  source: "ai" | "public_domain_adapted"; // yapay zeka üretimi ya da 1929 öncesi eserden uyarlama
  originalWork: { title: string; author: string; year: number } | null; // uyarlama ise
  chapterCount: number;
  coverSeed: string;                      // kapak çizimi cihazda bu tohumdan üretilir
  createdAt: string;
}

interface Chapter {
  id: string;
  storyId: string;
  index: number;                          // 1'den başlar
  title: string;
  language: LanguageCode;                 // metnin dili (hedef dil)
  glossLanguage: LanguageCode;            // bu yanıttaki anlamların dili (kullanıcının ana dili)
  level: CefrLevel;
  variant: "standard" | "easier";
  parentChapterId: string | null;         // easier ise standart bölümün id'si
  wordCount: number;
  paragraphs: Paragraph[];
  glosses: Gloss[];
  questions: ChapterQuestion[];
  newUnitIds: string[];                   // bu bölümde ilk kez tanıtılanlar
  recurringUnitIds: string[];             // önceki bölümlerden bilerek tekrar edilenler
  recurrenceHints: RecurrenceHint[];      // birimlerin aynı hikayede sonra geçtiği ilk bölüm
  publishedAt: string;
  contentVersion: number;
}

interface RecurrenceHint {
  unitId: string;
  nextChapterId: string | null;
  nextChapterIndex: number | null;
}

interface Paragraph {
  sentences: Sentence[];
}

interface Sentence {
  id: string;                             // bölüm içinde benzersiz, "s12"
  text: string;
  translation: string | null;             // cümlenin Chapter.glossLanguage dilindeki çevirisi; yoksa null
  tokens: Token[];
}

interface Token {
  i: number;                              // cümle içi sıra
  text: string;                           // görünen hali, "ran"
  unitId: string | null;                  // noktalama ve özel isimde null
  unitType: UnitType | null;
  phraseStart: boolean;                   // ifadenin ilk token'ı mı (ifadenin tüm token'ları aynı unitId'yi taşır)
  glossId: string | null;
  trailingSpace: boolean;
}

interface Gloss {
  id: string;
  unitId: string;
  unitType: UnitType;
  sentenceId: string;
  meaning: string;                        // bu cümledeki anlamı, Chapter.glossLanguage dilinde
  note: string | null;                    // kısa kullanım notu, aynı dilde
}

interface ChapterQuestion {
  id: string;
  prompt: string;                         // hedef dilde
  kind: "multiple_choice" | "true_false";
  options: string[];
  answerIndex: number;
}
