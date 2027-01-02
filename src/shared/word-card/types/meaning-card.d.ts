interface MeaningCardModel {
  unitKey: string;
  unitType: UnitType;
  headword: string; // "give up"
  kind: string | null; // tür satırı, sözlük kaydından ("kalıp fiil · 2 kelime"); yoksa null
  meaningInSentence: string; // ana dilde, bu cümlede
  glossLanguage: LanguageCode; // "TR" rozeti için
  sentenceTranslation: string | null; // "Bu cümlede" kutusu: cümlenin ana dildeki çevirisi; yoksa kutu gizlenir
  note: string | null;
}
