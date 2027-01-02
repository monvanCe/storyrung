import { SKY_HEIGHT, SKY_LABEL_SLOTS, SKY_SEED, SKY_STARS, SKY_WIDTH } from "../consts/word-map";

interface Slot {
  x: number;
  y: number;
  radius: number;
  bright: boolean;
  delay: number;
}

// Panodaki üretici: seed=(seed*9301+49297)%233280; sırayla parlak mı (>.55), x, y, (parlaksa yarıçap 3–5), gecikme.
function buildSlots(): Slot[] {
  let seed = SKY_SEED;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: SKY_STARS }, () => {
    const bright = rnd() > 0.55;
    const x = Math.round(rnd() * SKY_WIDTH);
    const y = Math.round(rnd() * SKY_HEIGHT);
    const radius = bright ? 3 + Math.round(rnd() * 2) : 2;
    return { x, y, radius, bright, delay: rnd() * 2.6 };
  });
}

const SLOTS = buildSlots();

const byEncounters = (a: UserWordListItem, b: UserWordListItem) => b.encounters - a.encounters || a.unitId.localeCompare(b.unitId);

// Bildiğin kelimeler parlak yuvalara, diğerleri soluk yuvalara yerleşir; yuvalar sabit olduğundan gökyüzü her açılışta aynıdır.
export function buildSky(words: UserWordListItem[], knownAfter: number): { nodes: SkyNode[]; labels: SkyLabel[] } {
  const known = words.filter((word) => word.status === "known").sort(byEncounters);
  const others = words.filter((word) => word.status !== "known").sort(byEncounters);
  const queues = { bright: [...known], dim: [...others] };
  const nodes: SkyNode[] = [];
  SLOTS.forEach((slot) => {
    const word = (slot.bright ? queues.bright : queues.dim).shift();
    if (!word) return;
    nodes.push({
      unitKey: word.unitId,
      headword: word.text,
      status: word.status,
      brightness: Math.min(1, word.encounters / knownAfter),
      x: slot.x / SKY_WIDTH,
      y: slot.y / SKY_HEIGHT,
      radius: slot.radius,
      delay: slot.delay,
    });
  });
  const labels = SKY_LABEL_SLOTS.flatMap((slot, index) => {
    const word = slot.bright ? known[index] : others[index - 2];
    return word ? [{ unitKey: word.unitId, headword: word.text, left: slot.left, top: slot.top, size: slot.size, bright: slot.bright }] : [];
  });
  return { nodes, labels };
}
