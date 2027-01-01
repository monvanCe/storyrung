import { StyleSheet, View } from "react-native";
import { colors, spacing } from "@/core/shared/theme";
import { BOOKS_PER_RUNG } from "../consts/ladder";
import { LADDER_LEVELS } from "../consts/levels";

interface Props {
  level: CefrLevel;
  filled: number;
  accessibilityLabel: string;
}

// Main'deki merdiven: dört basamak, üstte B2. Geçilen basamaklar dolu, mevcut basamak `filled` parça kadar, üstündekiler sönük.
export function LadderStack({ level, filled, accessibilityLabel }: Props) {
  const current = LADDER_LEVELS.indexOf(level);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={styles.rail}
    >
      {[...LADDER_LEVELS].reverse().map((rung) => {
        const index = LADDER_LEVELS.indexOf(rung);
        const count =
          index < current ? BOOKS_PER_RUNG : index === current ? filled : 0;
        return (
          <View key={rung} style={[styles.row, index > current && styles.dim]}>
            {Array.from({ length: BOOKS_PER_RUNG }, (_, segment) => (
              <View
                key={segment}
                style={[
                  styles.segment,
                  segment < count &&
                    (index < current ? styles.past : styles.filled),
                ]}
              />
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: 112,
    gap: spacing.md + 2,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.segmentBorder,
  },
  row: { flexDirection: "row", gap: 3, height: 10 },
  dim: { opacity: 0.5 },
  segment: { flex: 1, borderRadius: 3, backgroundColor: colors.segment },
  filled: { backgroundColor: colors.accent },
  past: { backgroundColor: colors.accentDim },
});
