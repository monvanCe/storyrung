import { StyleSheet, View } from "react-native";
import { colors, spacing } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "../consts/ladder";

interface Props {
  level: CefrLevel;
  filled: number;
  accessibilityLabel: string;
}

// Basamağın parçaları: dolanlar altın, son dolan parlak, kalanlar sönük.
export function Ladder({ level, filled, accessibilityLabel }: Props) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.rung}
    >
      <Text variant="label" color="accent" style={styles.level}>
        {level}
      </Text>
      <View style={styles.segments}>
        {Array.from({ length: BOOKS_PER_RUNG }, (_, index) => (
          <View
            key={index}
            style={[
              styles.segment,
              index < filled && styles.filled,
              index === filled - 1 && styles.last,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rung: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.segmentBorder,
  },
  level: { position: "absolute", left: -spacing.xl - spacing.sm },
  segments: { flex: 1, flexDirection: "row", gap: 3 },
  segment: {
    flex: 1,
    height: 9,
    borderRadius: 3,
    backgroundColor: colors.segment,
  },
  filled: { backgroundColor: colors.accent },
  last: { backgroundColor: colors.accentHigh },
});
