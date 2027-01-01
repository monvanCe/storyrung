import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { itemParts, StoryCover } from "@/shared/story-cover";

interface Props {
  item: LibraryItem;
  finishedChapters: number;
  onPress: () => void;
}

export function ContinueCard({ item, finishedChapters, onPress }: Props) {
  const { t } = useTranslation();
  const part = itemParts(item);
  const done = Math.max(finishedChapters, item.progress?.chaptersFinished ?? 0);
  const ratio =
    part.chapterCount > 0 ? Math.min(1, done / part.chapterCount) : 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={part.title}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.cover}>
        <StoryCover
          title={part.title}
          level={part.level}
          seed={part.coverSeed}
          height={104}
          showTitle={false}
        />
      </View>
      <View style={styles.body}>
        <Text variant="title">{part.title}</Text>
        <Text variant="caption" color="textMuted">
          {`${t(`genre.${part.genre}`)} · ${t("card.progress", { done, total: part.chapterCount })}`}
        </Text>
        <View style={styles.track}>
          <View
            style={[styles.fill, { width: `${Math.round(ratio * 100)}%` }]}
          />
        </View>
        <Text variant="caption" color="textMuted">
          {t("card.known", { percent: Math.round(item.knownRatio * 100) })}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: spacing.md + 2,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderRaised,
    backgroundColor: colors.surfaceRaised,
  },
  cover: { width: 74 },
  body: { flex: 1, gap: spacing.sm - 2, minWidth: 0 },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.segment,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: colors.accent },
});
