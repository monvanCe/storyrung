import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";

interface Props {
  chapter: ChapterSummary;
  state: ChapterState;
  percent: number | null;
  index: number;
  onPress: () => void;
}

const palette = {
  done: { dot: colors.accentSurface, dotText: colors.accent, title: colors.chipText, status: colors.textMuted },
  now: { dot: colors.accent, dotText: colors.onAccent, title: colors.accentHigh, status: colors.accent },
  next: { dot: colors.chip, dotText: colors.text, title: colors.text, status: colors.textMuted },
  later: { dot: colors.guess, dotText: colors.textDim, title: colors.textDim, status: colors.textDim },
};

// Bölüm satırı: numara, başlık ve durum; rowIn .4s ease-out, satır başına .06s gecikme (soldan 12 px).
export function ChapterRow({ chapter, state, percent, index, onPress }: Props) {
  const { t } = useTranslation();
  const enter = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateX: -12 }] } },
    duration: 0.4,
    timing: "ease-out",
    delay: index * 0.06,
    fill: "both",
  });
  const colorsOf = palette[state];
  const status = {
    done: t("series.read"),
    now: percent === null ? t("series.next") : t("series.percent", { percent }),
    next: t("series.next"),
    later: t("series.notWritten"),
  }[state];
  return (
    <Animated.View style={enter}>
      <Pressable accessibilityRole="button" disabled={!chapter.isPublished} onPress={onPress} style={styles.row}>
        <View style={[styles.dot, { backgroundColor: colorsOf.dot }]}>
          <Text style={[styles.dotText, { color: colorsOf.dotText }]}>{chapter.index}</Text>
        </View>
        <Text style={[styles.title, { color: colorsOf.title }]}>
          {chapter.isPublished ? chapter.title : t("series.chapterTitle", { index: chapter.index })}
        </Text>
        <Text style={[styles.status, { color: colorsOf.status }]}>{status}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 50, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.navBorder },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  dotText: { fontFamily: fonts.uiSemiBold, fontSize: 12 },
  title: { flex: 1, fontFamily: fonts.reading, fontSize: 15 },
  status: { fontSize: 12 },
});
