import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { coverColor, itemParts } from "@/shared/story-cover";

interface Props {
  item: LibraryItem;
  index: number;
  onPress: () => void;
}

// "Hepsi" listesindeki satır: mini kapak, başlık, tür ve durum metni, seviye rozeti; rowIn .4s, satır başına .06s gecikme.
export function CategoryRow({ item, index, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const enter = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 10 }] } },
    duration: 0.4,
    timing: "ease-out",
    delay: Math.min(index, 5) * 0.06,
    fill: "both",
  });
  const done = item.progress?.chaptersFinished ?? 0;
  const finished = !!item.progress && done >= part.chapterCount;
  const minutes = item.story?.readingMinutes ?? 0;
  const meta =
    item.kind === "series"
      ? t(done > 0 ? "category.rowSeriesReading" : "category.rowSeries", { total: part.chapterCount })
      : t(finished ? "category.rowStoryDone" : "category.rowStory", { minutes });
  return (
    <Animated.View style={enter}>
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.row}>
        <View style={[styles.cover, { backgroundColor: coverColor(part.coverSeed) }]}>
          <View style={styles.rule} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>{part.title}</Text>
          <Text style={styles.meta}>{meta}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{part.level}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { padding: 10, borderRadius: 16, backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: 12 },
  cover: {
    width: 52,
    height: 72,
    padding: 8,
    justifyContent: "flex-start",
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    borderLeftWidth: 5,
    borderLeftColor: colors.coverShade,
  },
  rule: { width: 18, height: 2, backgroundColor: colors.accent },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.readingMedium, fontSize: 16 },
  meta: { fontSize: 12, color: colors.textMuted },
  badge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, backgroundColor: colors.accentSurface },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.accentHigh },
});
