// Mock bölümleri kısa bir işaretlemeden üretir:
//   ~Mira       özel isim (dokunulmaz)
//   {gave up|give up}   ifade (tek birim; çizgiden sonrası birim adı, yoksa yüzey metni)
//   word        sözlükte varsa dokunulabilir kelime, yoksa düz metin
// Noktalama ayrı token olur.

import { translationsTr } from "./translations";

interface GlossEntry {
  meaning: string;
  note?: string;
}

type Dictionary = Record<string, GlossEntry>;

function unitIdOf(text: string): string {
  return `u-${text.toLowerCase().replace(/\s+/g, "-")}`;
}

function tokenizeSentence(
  markup: string,
  sentenceId: string,
  dictionary: Dictionary,
  glosses: Map<string, Gloss>,
): Token[] {
  const tokens: Token[] = [];
  const pieces = markup.match(/\{[^}]+\}[.,!?;:]*|\S+/g) ?? [];
  const push = (
    text: string,
    unit: { id: string; type: UnitType } | null,
    trailingSpace: boolean,
  ) => {
    const entry = unit ? dictionary[unit.id] : null;
    let glossId: string | null = null;
    if (unit && entry) {
      glossId = `g-${sentenceId}-${unit.id}`;
      glosses.set(glossId, {
        id: glossId,
        unitId: unit.id,
        unitType: unit.type,
        sentenceId,
        meaning: entry.meaning,
        note: entry.note ?? null,
      });
    }
    tokens.push({
      i: tokens.length,
      text,
      unitId: unit && entry ? unit.id : null,
      unitType: unit && entry ? unit.type : null,
      phraseStart: unit?.type === "phrase" && !!entry,
      glossId,
      trailingSpace,
    });
  };

  pieces.forEach((piece, index) => {
    const spaceAfter = index < pieces.length - 1;
    const phrase = piece.match(/^\{([^}]+)\}([.,!?;:]*)$/);
    const body = phrase ? phrase[1] : piece;
    const punctuation = phrase
      ? phrase[2]
      : (piece.match(/[.,!?;:]+$/)?.[0] ?? "");
    const core = phrase
      ? body.split("|")[0]
      : body.slice(0, body.length - punctuation.length);

    if (phrase) {
      const unit = {
        id: unitIdOf(body.split("|")[1] ?? core),
        type: "phrase" as UnitType,
      };
      const words = core.split(" ");
      words.forEach((word, wordIndex) => {
        const last = wordIndex === words.length - 1;
        // Aynı ifadenin tüm token'ları aynı unitId'yi taşır; yalnızca ilki phraseStart olur.
        push(word, unit, !last || (!punctuation && spaceAfter));
        if (wordIndex > 0) tokens[tokens.length - 1].phraseStart = false;
      });
    } else if (core.startsWith("~")) {
      push(core.slice(1), null, !punctuation && spaceAfter);
    } else {
      push(
        core,
        { id: unitIdOf(core), type: "lemma" },
        !punctuation && spaceAfter,
      );
    }
    if (punctuation) push(punctuation, null, spaceAfter);
  });
  return tokens;
}

export function buildChapter(params: {
  id: string;
  storyId: string;
  index: number;
  title: string;
  level: CefrLevel;
  paragraphs: string[][];
  dictionary: Dictionary;
  newUnitIds: string[];
  glossLanguage: LanguageCode;
  questions?: ChapterQuestion[];
  variant?: "standard" | "easier";
  parentChapterId?: string;
  recurrenceHints?: RecurrenceHint[];
  declaredWordCount?: number; // metni kısa mock bölümlerde sunucunun bildirdiği kelime sayısı
}): Chapter {
  const glosses = new Map<string, Gloss>();
  let sentenceCounter = 0;
  let wordCount = 0;
  const paragraphs: Paragraph[] = params.paragraphs.map((sentences) => ({
    sentences: sentences.map((markup) => {
      sentenceCounter += 1;
      const id = `s${sentenceCounter}`;
      const tokens = tokenizeSentence(markup, id, params.dictionary, glosses);
      wordCount += markup.split(/\s+/).length;
      const text = tokens
        .map((token) => token.text + (token.trailingSpace ? " " : ""))
        .join("")
        .trim();
      return { id, text, translation: params.glossLanguage === "tr" ? (translationsTr[markup] ?? null) : null, tokens };
    }),
  }));
  return {
    id: params.id,
    storyId: params.storyId,
    index: params.index,
    title: params.title,
    language: "en",
    glossLanguage: params.glossLanguage,
    level: params.level,
    variant: params.variant ?? "standard",
    parentChapterId: params.parentChapterId ?? null,
    wordCount: params.declaredWordCount ?? wordCount,
    paragraphs,
    glosses: [...glosses.values()],
    questions: params.questions ?? [],
    newUnitIds: params.newUnitIds,
    recurrenceHints: params.recurrenceHints ?? [],
    recurringUnitIds: [],
    publishedAt: "2026-12-01T08:00:00.000Z",
    contentVersion: 1,
  };
}
