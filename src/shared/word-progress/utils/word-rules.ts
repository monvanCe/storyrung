import { DEFAULT_ENCOUNTER_RULES } from "../consts/encounter-rules";

function blankWord(
  language: LanguageCode,
  unit: WordUnit,
  now: string,
): UserWord {
  return {
    language,
    unitId: unit.unitId,
    unitType: unit.unitType,
    text: unit.text,
    status: "new",
    encounters: 0,
    taps: 0,
    manuallySet: false,
    firstSeenAt: now,
    lastSeenAt: now,
    updatedAt: now,
  };
}

// Dokunma: sayaç sıfırlanır ve kelime "öğreniyorum" olur. Elle seçilmiş durum korunur.
export function applyTap(
  word: UserWord | null,
  language: LanguageCode,
  unit: WordUnit,
  now: string,
  rules: EncounterRules = DEFAULT_ENCOUNTER_RULES,
): UserWord {
  const current = word ?? blankWord(language, unit, now);
  return {
    ...current,
    taps: current.taps + 1,
    encounters: rules.tapResetsEncounters ? 0 : current.encounters,
    status: current.manuallySet ? current.status : "learning",
    lastSeenAt: now,
    updatedAt: now,
  };
}

// "Biliyorum" / "Öğreniyorum": elle seçilen durum otomatik kurallardan üstündür.
export function applyMark(
  word: UserWord | null,
  language: LanguageCode,
  unit: WordUnit,
  status: "known" | "learning",
  now: string,
  rules: EncounterRules = DEFAULT_ENCOUNTER_RULES,
): UserWord {
  const current = word ?? blankWord(language, unit, now);
  return {
    ...current,
    status,
    manuallySet: true,
    encounters: status === "known" ? rules.knownAfter : 0,
    lastSeenAt: now,
    updatedAt: now,
  };
}

// Bölümde dokunulmadan görülen birimler: her birim bölüm başına en fazla bir kez sayılır.
// Sayaç eşiğe ulaşınca (elle seçilmemişse) kelime "biliyorum" olur.
export function applySeenInChapter(
  words: Map<string, UserWord>,
  language: LanguageCode,
  chapterUnits: WordUnit[],
  tappedUnitIds: Set<string>,
  now: string,
  rules: EncounterRules = DEFAULT_ENCOUNTER_RULES,
): UserWord[] {
  const seen = new Map<string, WordUnit>();
  chapterUnits.forEach((unit) => {
    if (tappedUnitIds.has(unit.unitId)) return;
    if (rules.countOncePerChapter && seen.has(unit.unitId)) return;
    seen.set(unit.unitId, unit);
  });

  return [...seen.values()].map((unit) => {
    const current = words.get(unit.unitId) ?? blankWord(language, unit, now);
    const encounters = Math.min(current.encounters + 1, rules.knownAfter);
    const becomesKnown = !current.manuallySet && encounters >= rules.knownAfter;
    return {
      ...current,
      encounters,
      status: becomesKnown ? "known" : current.status,
      lastSeenAt: now,
      updatedAt: now,
    };
  });
}
