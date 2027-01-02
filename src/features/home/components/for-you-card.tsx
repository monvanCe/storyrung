import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { itemParts } from "@/shared/story-cover";

const SPINES = [colors.spineViolet, colors.spineSky, colors.spineRust, colors.spineMoss, colors.accentDim];

function hash(seed: string): number {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

interface Props {
  item: LibraryItem;
  finishedChapters: number;
  onPress: () => void;
}

// "Senin için" küçük kartı: kitap sırtı çizimi (kapak tohumundan), başlık, tür ve ilerleme, bildiğin kelime çipi.
export function ForYouCard({ item, finishedChapters, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const seed = hash(part.coverSeed);
  const count = item.kind === "series" ? 3 : 2;
  const done = Math.max(finishedChapters, item.progress?.chaptersFinished ?? 0);
  const genre = t(`genre.${part.genre}`);
  const meta =
    item.kind === "series"
      ? t("home.forYouSeries", { genre, done, total: part.chapterCount })
      : t("home.storyMeta", { genre, chapters: part.chapterCount === 1 ? t("home.singleChapter") : t("card.chapters", { count: part.chapterCount }) });
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={part.title} onPress={onPress} style={styles.card}>
      <View style={styles.spines} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: count }, (_, index) => {
          const bit = (seed >>> (index * 4)) & 15;
          return (
            <View
              key={index}
              style={{ width: 10 + (bit % 5), height: 36 + (bit % 11), backgroundColor: SPINES[(seed + index) % SPINES.length], borderRadius: 2 }}
            />
          );
        })}
      </View>
      <Text style={styles.title}>{part.title}</Text>
      <Text style={styles.meta}>{meta}</Text>
      <View style={styles.chip}>
        <Text style={styles.chipText}>{t("home.knownShort", { percent: Math.round(item.knownRatio * 100) })}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, padding: 14, borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: 8 },
  spines: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 46 },
  title: { fontFamily: fonts.reading, fontSize: 15 },
  meta: { fontSize: 12, color: colors.textMuted },
  chip: { alignSelf: "flex-start", paddingVertical: 3, paddingHorizontal: 7, borderRadius: 8, backgroundColor: colors.chip },
  chipText: { fontSize: 11 },
});
