import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Button, Screen, Text, useAnimation } from "@/core/shared/ui";

const SEGMENTS = 5;
// [üst, opaklık, etiket rengi]; A2 ve A1 satırları ayrı çizilir.
const ROWS = [
  { top: 50, opacity: 0.5, label: "B2", labelTop: 46, labelColor: colors.textDim },
  { top: 140, opacity: 0.7, label: "B1", labelTop: 136, labelColor: colors.textDim },
];

function Segments({ fill, first }: { fill: string; first?: "seg" }) {
  const seg = useAnimation({
    keyframes: { "0%, 30%": { transform: [{ scaleX: 0 }] }, "70%, 100%": { transform: [{ scaleX: 1 }] } },
    duration: 2.2,
    timing: cubicBezier(0.2, 0.8, 0.2, 1),
    fill: "both",
  });
  return (
    <>
      {Array.from({ length: SEGMENTS }, (_, index) => (
        <Animated.View
          key={index}
          style={[
            styles.segment,
            { backgroundColor: fill },
            first && index === 0 && styles.segmentFirst,
            first && index === 0 && seg,
          ]}
        />
      ))}
    </>
  );
}

// BookDoneFirstRung: fener düşer (drop), ilk parça dolar (seg), halo belirir, metin 1.6 sn'de gelir (up).
export function FirstRungScreen() {
  const { t } = useTranslation();
  const { state } = useSession();
  const level = state.level;
  const drop = useAnimation({
    keyframes: {
      "0%": { transform: [{ translateY: -120 }], opacity: 0 },
      "55%": { transform: [{ translateY: 0 }], opacity: 1 },
      "75%": { transform: [{ translateY: 6 }] },
      "100%": { transform: [{ translateY: 0 }], opacity: 1 },
    },
    duration: 1.4,
    timing: cubicBezier(0.3, 0.8, 0.4, 1),
    delay: 0.2,
    fill: "both",
  });
  const halo = useAnimation({
    keyframes: {
      "0%, 60%": { opacity: 0, transform: [{ scale: 0.4 }] },
      "80%": { opacity: 1, transform: [{ scale: 1.15 }] },
      "100%": { opacity: 0.7, transform: [{ scale: 1 }] },
    },
    duration: 2.4,
    timing: "ease-out",
    fill: "both",
  });
  const up = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 12 }] } },
    duration: 0.6,
    timing: "ease-out",
    delay: 1.6,
    fill: "both",
  });
  return (
    <Screen background={backgrounds.bookDoneFirstRung} backgroundColor={colors.nav}>
      <View style={styles.ladder} accessibilityRole="image" accessibilityLabel={t("firstRung.label", { level })}>
        <View style={[styles.rail, { left: 20 }]} />
        <View style={[styles.rail, { left: 176 }]} />
        {ROWS.map((row) => (
          <View key={row.label}>
            <View style={[styles.row, { top: row.top, opacity: row.opacity }]}>
              <Segments fill={colors.segment} />
            </View>
            <Text style={[styles.label, { top: row.labelTop, color: row.labelColor }]}>{row.label}</Text>
          </View>
        ))}
        <View style={[styles.row, { top: 230 }]}>
          <Segments fill={colors.segment} first="seg" />
        </View>
        <Text style={[styles.label, { top: 226, color: colors.accent }]}>{level}</Text>
        <View style={[styles.row, { top: 320 }]}>
          <Segments fill={colors.accentDim} />
        </View>
        <Text style={[styles.label, { top: 316, color: colors.textMuted }]}>A1</Text>
        <Animated.View style={[styles.halo, halo]} />
        <Animated.View style={[styles.drop, drop]}>
          <Svg width={30} height={36} viewBox="0 0 30 36">
            <Path d="M6 6 Q15 0 24 8" fill="none" stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" />
            <Path d="M9 10 L21 10 L25 26 L5 26 Z" fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
            <Ellipse cx={15} cy={26} rx={10} ry={3} fill={colors.accentHigh} />
          </Svg>
        </Animated.View>
      </View>
      <Animated.View style={[styles.copy, up]}>
        <Text style={styles.title}>{t("firstRung.title")}</Text>
        <Text style={styles.body}>{t("firstRung.body", { level })}</Text>
      </Animated.View>
      <View style={styles.footer}>
        <Button label={t("firstRung.toLibrary")} onPress={() => router.replace("/")} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  ladder: { width: 240, height: 380, marginTop: 70, alignSelf: "center" },
  rail: { position: "absolute", top: 0, bottom: 0, width: 4, borderRadius: 2, backgroundColor: colors.segmentBorder },
  row: { position: "absolute", left: 24, width: 152, height: 14, flexDirection: "row", gap: 3 },
  segment: { flex: 1, borderRadius: 3, transformOrigin: "left center" },
  segmentFirst: { backgroundColor: colors.accentHigh, boxShadow: "0 0 14px rgba(242,200,121,.8)" },
  label: { position: "absolute", left: 196, fontFamily: fonts.uiSemiBold, fontSize: 15 },
  halo: {
    position: "absolute",
    left: 10,
    top: 195,
    width: 120,
    height: 80,
    borderRadius: 60,
    backgroundImage: "radial-gradient(closest-side, rgba(242,200,121,.5), rgba(242,200,121,0))",
  },
  drop: { position: "absolute", left: 40, top: 194, filter: [{ dropShadow: { offsetX: 0, offsetY: 0, standardDeviation: 10, color: "rgba(242,200,121,.8)" } }] },
  copy: { paddingTop: 30, paddingHorizontal: 28, alignItems: "center", gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 28, textAlign: "center" },
  body: { fontSize: 15, lineHeight: 23.25, color: colors.textFaint, textAlign: "center" },
  footer: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30 },
});
