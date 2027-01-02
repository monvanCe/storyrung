// "yarın 08:00" / "bugün 08:00" için gün ve saat parçalarını üretir.
export function nextParts(iso: string, now = new Date()): { day: "today" | "tomorrow" | "date"; time: string; date: string } {
  const at = new Date(iso);
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diff = Math.round((startOfDay(at) - startOfDay(now)) / 86_400_000);
  return {
    day: diff <= 0 ? "today" : diff === 1 ? "tomorrow" : "date",
    time: `${String(at.getHours()).padStart(2, "0")}:${String(at.getMinutes()).padStart(2, "0")}`,
    date: at.toLocaleDateString(undefined, { day: "numeric", month: "long" }),
  };
}
