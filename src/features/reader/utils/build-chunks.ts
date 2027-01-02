// Bir cümlenin parçalarını boşlukla ayrılan öbeklere toplar: "lighthouse." gibi kelime + noktalama tek öbek olur,
// böylece satır sonu kelimeyi noktalamadan ayırmaz.
export function buildChunks(segments: TextSegment[]): TextSegment[][] {
  const chunks: TextSegment[][] = [];
  let current: TextSegment[] = [];
  segments.forEach((segment, position) => {
    current.push(segment);
    if (segment.trailingSpace || position === segments.length - 1) {
      chunks.push(current);
      current = [];
    }
  });
  return chunks;
}
