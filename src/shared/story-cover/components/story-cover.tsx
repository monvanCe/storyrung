import { StyleSheet, View } from "react-native";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { coverColor } from "../utils/cover-color";

interface Props {
  title: string;
  level: CefrLevel;
  seed: string;
  height?: number;
  showTitle?: boolean; // dar kapaklarda başlık gizlenir
}

// Kapak cihazda coverSeed'den çizilir: renkli kitap sırtı, başlık ve seviye rozeti.
export function StoryCover({
  title,
  level,
  seed,
  height = 170,
  showTitle = true,
}: Props) {
  return (
    <View
      accessible={false}
      style={[styles.cover, { height, backgroundColor: coverColor(seed) }]}
    >
      <View style={styles.rule} />
      {showTitle ? <Text style={styles.title}>{title}</Text> : <View />}
      <View style={styles.badge}>
        <Text variant="caption" color="accentHigh" style={styles.badgeText}>
          {level}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: {
    justifyContent: "space-between",
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md + 2,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: radii.md + 2,
    borderBottomRightRadius: radii.md + 2,
    borderLeftWidth: 8,
    borderLeftColor: "rgba(0,0,0,0.28)",
  },
  rule: { width: 34, height: 2, backgroundColor: colors.accent },
  title: {
    fontFamily: fonts.reading,
    fontSize: fontSizes.bodyLarge,
    lineHeight: fontSizes.bodyLarge * 1.25,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm - 1,
    paddingVertical: 3,
    borderRadius: radii.md - 2,
    backgroundColor: "rgba(11,17,32,0.55)",
  },
  badgeText: { fontFamily: fonts.uiSemiBold },
});
