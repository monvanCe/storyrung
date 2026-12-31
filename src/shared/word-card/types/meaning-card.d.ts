interface MeaningCardModel {
  unitKey: string;
  unitType: UnitType;
  headword: string;             // "give up"
  meaningInSentence: string;    // ana dilde, bu cümlede
  baseMeaning: string | null;   // genel sözlük anlamı; WordDetail (M7) gelene kadar null
  note: string | null;
  sentence: string;
  status: WordStatus;
  encounters: number;           // 0–5
}
