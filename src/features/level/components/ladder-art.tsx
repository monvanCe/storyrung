import { StyleSheet, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "@/shared/ladder";
import { LADDER_ORDER, LANTERN_OFFSET, LANTERN_PATHS, LEVELS, RUNG_TOP } from "../consts/level";

interface Props {
  level: CefrLevel; // dolmakta olan basamak
  filled: number; // o basamakta dolu parça sayısı
  lantern: CefrLevel; // fenerin durduğu basamak
  lit?: CefrLevel | null; // yanan (yeni ulaşılan) basamak
  label: string;
}

const LANTERN_EASE = cubicBezier(0.34, 1.45, 0.5, 1);

function Rung({ rung, level, filled, lit }: { rung: CefrLevel; level: CefrLevel; filled: number; lit: boolean }) {
  const reduce = useReducedMotion();
  const below = LEVELS.indexOf(rung) < LEVELS.indexOf(level);
  const current = rung === level;
  const transition = reduce
    ? undefined
    : ({ transitionProperty: ["boxShadow", "borderColor"], transitionDuration: "0.6s", transitionDelay: "0.5s", transitionTimingFunction: "ease" } as never);
  if (!below && !current) {
    return (
      <Animated.View style={[styles.rung, styles.empty, { top: RUNG_TOP[rung] }, lit && styles.lit, transition]} />
    );
  }
  return (
    <View style={[styles.rung, styles.segments, { top: RUNG_TOP[rung] }]}>
      {Array.from({ length: BOOKS_PER_RUNG }, (_, index) => {
        const on = below || index < filled;
        return <View key={index} style={[styles.segment, { backgroundColor: !on ? colors.segment : below ? colors.accentDim : colors.accent }]} />;
      })}
    </View>
  );
}

// Merdiven çizimi (250×240): iki ray, dört basamak (B2, B1, A2, A1), etiketler ve basamaktan basamağa çıkan fener.
export function LadderArt({ level, filled, lantern, lit = null, label }: Props) {
  const reduce = useReducedMotion();
  const lanternMotion = reduce
    ? undefined
    : ({ transitionProperty: "top", transitionDuration: "0.9s", transitionTimingFunction: LANTERN_EASE } as never);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.art}>
      <View style={[styles.rail, { left: 30 }]} />
      <View style={[styles.rail, { left: 166 }]} />
      {LADDER_ORDER.map((rung) => (
        <Rung key={rung} rung={rung} level={level} filled={filled} lit={lit === rung} />
      ))}
      {LADDER_ORDER.map((rung) => {
        const color = rung === lit ? colors.accent : rung === level ? colors.text : LEVELS.indexOf(rung) < LEVELS.indexOf(level) ? colors.textMuted : colors.ladderLabel;
        return (
          <Text key={rung} style={[styles.label, { top: RUNG_TOP[rung] - 4, color }]}>
            {rung}
          </Text>
        );
      })}
      <Animated.View style={[styles.lantern, { top: RUNG_TOP[lantern] - LANTERN_OFFSET }, lanternMotion]}>
        <Svg width={28} height={34} viewBox="0 0 28 34">
          <Path d={LANTERN_PATHS.hook} stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d={LANTERN_PATHS.body} fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
          <Ellipse cx={14} cy={19} rx={5} ry={7} fill={colors.accentHigh} />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { width: 250, height: 240, marginTop: 8, alignSelf: "center" },
  rail: { position: "absolute", top: 0, bottom: 0, width: 4, borderRadius: 2, backgroundColor: colors.segmentBorder },
  rung: { position: "absolute", left: 34, width: 132, height: 12 },
  empty: { backgroundColor: colors.rungEmpty, borderWidth: 1, borderColor: colors.segment, borderRadius: 4 },
  lit: { borderColor: colors.accent, boxShadow: "0 0 22px 4px rgba(242, 200, 121, 0.55)" },
  segments: { flexDirection: "row", gap: 3 },
  segment: { flex: 1, borderRadius: 3 },
  label: { position: "absolute", left: 188, fontFamily: fonts.uiSemiBold, fontSize: 15 },
  lantern: { position: "absolute", left: 86, filter: [{ dropShadow: { offsetX: 0, offsetY: 0, standardDeviation: 10, color: "rgba(242, 200, 121, 0.8)" } }] },
});
