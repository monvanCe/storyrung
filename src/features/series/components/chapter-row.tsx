import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, fontSizes, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

type State = "read" | "next" | "waiting" | "later";

interface Props {
  chapter: ChapterSummary;
  state: State;
  onPress: () => void;
}

export function ChapterRow({ chapter, state, onPress }: Props) {
  const { t } = useTranslation();
  const label = {
    read: t("series.read"),
    next: t("series.next"),
    waiting: t("series.notWritten"),
    later: "",
  }[state];
  const muted = state === "waiting";
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!chapter.isPublished}
      onPress={onPress}
      style={styles.row}
    >
      <View
        style={[
          styles.dot,
          state === "read" && styles.dotRead,
          state === "next" && styles.dotNext,
        ]}
      >
        <Text
          style={[
            styles.dotText,
            { color: state === "next" ? colors.onAccent : colors.text },
          ]}
        >
          {chapter.index}
        </Text>
      </View>
      <Text
        variant="title"
        style={[styles.title, muted && { color: colors.textSubtle }]}
      >
        {chapter.title}
      </Text>
      <Text variant="caption" color={state === "next" ? "accent" : "textMuted"}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    minHeight: 50,
    paddingHorizontal: spacing.md + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.navBorder,
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.chip,
  },
  dotRead: { backgroundColor: colors.accentSurface },
  dotNext: { backgroundColor: colors.accent },
  dotText: { fontFamily: fonts.uiSemiBold, fontSize: fontSizes.caption },
  title: { flex: 1, fontSize: fontSizes.body },
});
