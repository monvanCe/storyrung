// Türkçe sayı ekleri (0–10): "3'ü", "7'sini". Yalnız küçük sayılar için; quiz ve kitap sayıları bu aralıktadır.
const POSSESSIVE = ["ı", "i", "si", "ü", "ü", "i", "sı", "si", "i", "u", "u"];
const ACCUSATIVE = ["ı", "ini", "sini", "ünü", "ünü", "ini", "sını", "sini", "ini", "unu", "unu"];

export function numberPossessive(n: number): string {
  return `${n}'${POSSESSIVE[Math.min(Math.max(n, 0), 10)]}`;
}

export function numberAccusative(n: number): string {
  return `${n}'${ACCUSATIVE[Math.min(Math.max(n, 0), 10)]}`;
}
