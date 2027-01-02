// Dil ekranı yalnızca iki liste de tek seçenekliyse atlanır; atlanınca hazır değerler kullanılır.
interface LanguageStep {
  skip: boolean;
  native: LanguageCode;
  target: LanguageCode;
}
