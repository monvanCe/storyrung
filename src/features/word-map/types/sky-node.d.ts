// Yıldız gökyüzündeki bir yıldız: konum 0–1 aralığında, deterministik (her açılışta aynı).
interface SkyNode {
  unitKey: string;
  headword: string;
  status: WordStatus;
  brightness: number; // encounters / knownAfter, 0–1
  x: number;
  y: number;
  radius: number;
  delay: number; // twinkle gecikmesi, saniye
}

interface SkyLabel {
  unitKey: string;
  headword: string;
  left: number;
  top: number;
  size: number;
  bright: boolean;
}
