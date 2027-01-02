import { StyleSheet, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { LEVEL_ORDER, SEGMENTS } from "../consts/home";
import { Lamp } from "./lamp";
import { Rise } from "./rise";

interface Props {
  level: CefrLevel;
  filled: number; // bu basamakta dolu parça (0–5)
  next: CefrLevel | null; // bir üst seviye
}

function Segment({ color, fresh }: { color: string; fresh: boolean }) {
  // segFill 1.1s cubic-bezier(.2,.8,.2,1) .6s both: son dolan parça soldan dolar.
  const fill = useAnimation({
    keyframes: { from: { transform: [{ scaleX: 0 }] } },
    duration: 1.1,
    timing: cubicBezier(0.2, 0.8, 0.2, 1),
    delay: 0.6,
    fill: "both",
  });
  return <Animated.View style={[styles.segment, { backgroundColor: color }, fresh && fill]} />;
}

// Merdiven kartı (panodaki .rise kartı): sol raf çizimi, sağda seviye ve ilerleme metni.
export function LadderCard({ level, filled, next }: Props) {
  const { t } = useTranslation();
  const currentIndex = LEVEL_ORDER.indexOf(level);
  const left = SEGMENTS - filled;
  return (
    <Rise style={styles.card}>
      <View style={styles.rail}>
        {LEVEL_ORDER.map((rung, index) => {
          const above = index < currentIndex;
          const below = index > currentIndex;
          const opacity = above ? (index === currentIndex - 1 ? 0.6 : 0.45) : 1;
          return (
            <View key={rung} style={[styles.row, { opacity }]}>
              {Array.from({ length: SEGMENTS }, (_, segment) => {
                const on = index === currentIndex && segment < filled;
                const color = below ? colors.accentDim : on ? colors.accent : colors.segment;
                return <Segment key={segment} color={color} fresh={on && segment === filled - 1} />;
              })}
            </View>
          );
        })}
        <Lamp style={[styles.lamp, { top: currentIndex * 24 + 1 }]} />
      </View>
      <View style={styles.text}>
        <Text style={styles.label}>{t("home.ladder")}</Text>
        <Text style={styles.level}>{level}</Text>
        <Text style={styles.sentence}>
          {next
            ? t("home.ladderText", { done: t(`home.done.${filled}` as never), left, next: t(`home.toLevel.${next}` as never) })
            : t("home.ladderTextTop", { done: t(`home.done.${filled}` as never) })}
        </Text>
        <Text style={styles.scale}>
          {LEVEL_ORDER.map((rung, index) => (
            <Text key={rung} style={rung === level ? styles.scaleCurrent : undefined}>
              {rung}
              {index < LEVEL_ORDER.length - 1 ? " · " : ""}
            </Text>
          ))}
        </Text>
      </View>
    </Rise>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    marginHorizontal: 16,
    padding: 18,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    gap: 18,
  },
  rail: {
    width: 112,
    paddingVertical: 4,
    paddingHorizontal: 12,
    gap: 14,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: colors.segmentBorder,
  },
  row: { flexDirection: "row", gap: 3, height: 10 },
  segment: { flex: 1, borderRadius: 3, transformOrigin: "left center" },
  lamp: { position: "absolute", right: -15, width: 14, height: 18, borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
  text: { flex: 1, gap: 6 },
  label: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.textMuted },
  level: { fontFamily: fonts.display, fontSize: 34, lineHeight: 34, color: colors.accent },
  sentence: { fontSize: 14, lineHeight: 19.6 },
  scale: { fontSize: 12, color: colors.textMuted },
  scaleCurrent: { fontFamily: fonts.uiSemiBold, color: colors.accent },
});
