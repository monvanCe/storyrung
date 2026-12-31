import { StyleSheet, View } from "react-native";
import { colors, fonts, fontSizes, radii, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  words: { unitId: string; text: string; meaning: string }[];
}

export function WordGrid({ words }: Props) {
  return (
    <View style={styles.grid}>
      {words.map((word) => (
        <View key={word.unitId} style={styles.card}>
          <Text style={styles.headword}>{word.text}</Text>
          <Text variant="caption" color="textMuted">
            {word.meaning}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  card: {
    width: "48.5%",
    padding: spacing.md,
    gap: 2,
    borderRadius: radii.lg - 2,
    borderWidth: 1,
    borderColor: colors.borderRaised,
    backgroundColor: colors.card,
  },
  headword: { fontFamily: fonts.reading, fontSize: fontSizes.bodyLarge, color: colors.accentHigh },
});
