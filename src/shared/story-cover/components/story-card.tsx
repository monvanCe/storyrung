import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { itemParts } from "../utils/item-parts";
import { StoryCover } from "./story-cover";

interface Props {
  item: LibraryItem;
  finishedChapters: number; // yerel ilerleme; sunucununkiyle büyük olan alınır
  onPress: () => void;
}

// Kütüphane kartı: kapak, tür ve ilerleme satırı, bilinen kelime oranı, ilerleme çubuğu.
export function StoryCard({ item, finishedChapters, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const done = Math.max(finishedChapters, item.progress?.chaptersFinished ?? 0);
  const ratio =
    part.chapterCount > 0 ? Math.min(1, done / part.chapterCount) : 0;
  const isFinished = done >= part.chapterCount && part.chapterCount > 0;
  const kindText =
    item.kind === "series"
      ? `${t(`genre.${part.genre}`)} · ${t("card.series")}`
      : t(`genre.${part.genre}`);
  const progressText = isFinished
    ? t("card.done")
    : done > 0
      ? t("card.progress", { done, total: part.chapterCount })
      : t("card.chapters", { count: part.chapterCount });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={part.title}
      onPress={onPress}
      style={styles.card}
    >
      <StoryCover title={part.title} level={part.level} seed={part.coverSeed} />
      <Text variant="caption" color="textMuted">
        {`${kindText} · ${progressText}`}
      </Text>
      <Text variant="caption" color="textMuted">
        {t("card.known", { percent: Math.round(item.knownRatio * 100) })}
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: spacing.sm },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.segment,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: colors.accent },
});
