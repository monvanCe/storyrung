// Kelime listesini ardışık satırlara böler (seviyeler karışık geldiği için sıra korunur).
export function splitLines(items: PlacementItem[], count: number): PlacementItem[][] {
  const size = Math.ceil(items.length / count);
  return Array.from({ length: count }, (_, index) => items.slice(index * size, (index + 1) * size)).filter(
    (line) => line.length > 0,
  );
}
