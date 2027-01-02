import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { itemParts } from "../utils/item-parts";
import { StoryCover } from "./story-cover";

interface Props {
  item: LibraryItem;
  finishedChapters: number; // yerel ilerleme; sunucununkiyle büyük olan alınır
  index: number; // giriş animasyonunun sırası
  onPress: () => void;
}

// Kitap kartı: kapak, "<tür/meta> · %NN bildiğin" satırı ve ilerleme çubuğu; bookIn .45s, kart başına .08s gecikme.
export function StoryCard({ item, finishedChapters, index, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const enter = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 16 }, { scale: 0.96 }] } },
    duration: 0.45,
    timing: "ease-out",
    delay: Math.min(index, 3) * 0.08,
    fill: "both",
  });
  const done = Math.max(finishedChapters, item.progress?.chaptersFinished ?? 0);
  const total = part.chapterCount;
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  const genre = t(`genre.${part.genre}`);
  const minutes = item.story?.readingMinutes;
  const meta =
    item.kind === "series"
      ? done > 0
        ? t("card.seriesProgress", { genre, current: Math.min(done + 1, total), total })
        : t("card.seriesNew", { genre, total })
      : done >= total && item.progress
        ? t("card.storyDone", { genre })
        : item.progress && done === 0
          ? t("card.notStarted")
          : total > 1
            ? t("card.storyChapters", { genre, total })
            : t("card.storyMinutes", { genre, minutes: minutes ?? 0 });

  return (
    <Animated.View style={[styles.wrap, enter]}>
      <Pressable accessibilityRole="button" accessibilityLabel={part.title} onPress={onPress} style={styles.card}>
        <StoryCover title={part.title} level={part.level} seed={part.coverSeed} />
        <Text style={styles.meta}>{`${meta} · ${t("card.knownShort", { percent: Math.round(item.knownRatio * 100) })}`}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, minWidth: 0 },
  card: { gap: 8 },
  meta: { fontSize: 12, color: colors.textMuted },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.segment, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: colors.accent },
});
