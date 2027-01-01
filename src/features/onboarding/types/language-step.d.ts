// Dil seçiminin hangi listeleri sorması gerektiği ve sormadıklarının hazır değeri.
interface LanguageStep {
  askNative: boolean;
  askTarget: boolean;
  native: LanguageCode;
  target: LanguageCode;
}
