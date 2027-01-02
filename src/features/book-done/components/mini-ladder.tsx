import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "@/shared/ladder";

interface Props {
  level: CefrLevel;
  filled: number;
  label: string;
}

function Rung({ kind, filled, level }: { kind: "dim" | "full" | "current"; filled: number; level?: CefrLevel }) {
  const lastSegment = useAnimation({
    keyframes: { "0%, 80%": { transform: [{ scaleX: 0 }] }, "100%": { transform: [{ scaleX: 1 }] } },
    duration: 2.6,
    timing: "ease-out",
    fill: "both",
  });
  const burst = useAnimation({
    keyframes: {
      "0%, 85%": { boxShadow: "0 0 0 0 rgba(242,200,121,0)" },
      "92%": { boxShadow: "0 0 28px 8px rgba(242,200,121,.7)" },
      "100%": { boxShadow: "0 0 14px 3px rgba(242,200,121,.4)" },
    },
    duration: 2.8,
    timing: "ease-out",
    fill: "both",
  });
  const complete = kind === "current" && filled >= BOOKS_PER_RUNG;
  return (
    <Animated.View style={[styles.rung, kind === "dim" && styles.dim, complete && burst]}>
      {Array.from({ length: BOOKS_PER_RUNG }, (_, index) => {
        const on = kind === "full" || (kind === "current" && index < filled);
        const last = kind === "current" && index === filled - 1;
        const color = kind === "full" ? colors.accentDim : last ? colors.accentHigh : on ? colors.accent : colors.segment;
        return <Animated.View key={index} style={[styles.segment, { backgroundColor: color }, last && lastSegment, last && styles.origin]} />;
      })}
      {level && (
        <Text style={styles.level}>{level}</Text>
      )}
    </Animated.View>
  );
}

// Sağ üst mini merdiven: sönük üst basamak, şu anki basamak (son parça doluyor), dolu alt basamak.
export function MiniLadder({ level, filled, label }: Props) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.rails}>
      <Rung kind="dim" filled={0} />
      <Rung kind="current" filled={filled} level={level} />
      <Rung kind="full" filled={BOOKS_PER_RUNG} />
    </View>
  );
}

const styles = StyleSheet.create({
  rails: {
    position: "absolute",
    right: 28,
    top: 40,
    width: 120,
    gap: 10,
    paddingHorizontal: 10,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.segmentBorder,
  },
  rung: { height: 9, flexDirection: "row", gap: 3, borderRadius: 3 },
  dim: { opacity: 0.5 },
  segment: { flex: 1, height: 9, borderRadius: 3 },
  origin: { transformOrigin: "left center" },
  level: { position: "absolute", left: -37, top: -3, fontFamily: fonts.uiSemiBold, fontSize: 12, color: colors.accent },
});
