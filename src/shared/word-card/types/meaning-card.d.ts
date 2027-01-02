interface MeaningCardModel {
  unitKey: string;
  unitType: UnitType;
  headword: string; // "give up"
  kind: string | null; // tür satırı, sözlük kaydından ("kalıp fiil · 2 kelime"); yoksa null
  meaning: string; // "TR" satırı: genel anlam (WordDetail.unit.baseGloss); gelene kadar bu cümledeki anlam
  meaningInSentence: string | null; // "Bu cümlede" kutusu: Gloss.meaning; genel anlam henüz yokken null (kutu gizli)
  glossLanguage: LanguageCode; // "TR" rozeti için
  note: string | null;
}
