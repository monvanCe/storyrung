import { readSetting, writeSetting } from "./settings";

// Hikaye başına cihazda tutulan tercih (K4): "sadece bu hikayeyi kolaylaştır". Sonraki bölümler kolay sürümle açılır.
export function getStoryEasier(storyId: string): boolean {
  return readSetting(`story_prefs.easier.${storyId}`) === "1";
}

export function setStoryEasier(storyId: string, easier: boolean): void {
  writeSetting(`story_prefs.easier.${storyId}`, easier ? "1" : "0");
}
