// Bir cümlenin ekranda tek parça çizilen bölümü: düz metin ya da dokunulabilir kelime/ifade.
interface TextSegment {
  key: string;                  // `${sentenceId}:${ilk token sırası}`
  text: string;                 // ifadede tüm token'lar birleşik
  trailingSpace: boolean;
  sentenceId: string;
  unit: WordUnit | null;        // null ise düz metin
  glossId: string | null;
  isNewInChapter: boolean;
  status: WordStatus | null;
}
