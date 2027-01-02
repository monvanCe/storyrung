// Seviye durumu: sunucu cevabı (varsa) ile yerel verilerden hesaplanan değerlerin birleşimi.
interface LevelStatusView extends LevelStatus {
  recentNewWordTaps: number; // son iki bitmiş bölümde yeni kelimeye dokunma sayısı (yerel kayıtlardan)
  fromServer: boolean; // false: çevrimdışı, yalnız yerel veriler
}
