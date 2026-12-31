interface EncounterRules {
  knownAfter: number;           // 5
  tapResetsEncounters: boolean; // true
  countOncePerChapter: boolean; // true
}

interface WordUnit {
  unitId: string;
  unitType: UnitType;
  text: string;
}
