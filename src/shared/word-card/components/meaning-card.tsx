import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text, cubicBezier, useAnimation } from "@/core/shared/ui";

interface Props {
  model: MeaningCardModel;
  onKnown: () => void;
  onLearning: () => void;
}

const HALO_GLOW = "radial-gradient(closest-side, rgba(242,200,121,.55), rgba(242,200,121,0))";

// Anlam kartı: alttan cardUp .5s ile çıkar, üstündeki halo 1.4s parlar; kelime değişince kart yerinde kalır.
export function MeaningCard({ model, onKnown, onLearning }: Props) {
  const { t } = useTranslation();
  const rise = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 60 }] } },
    duration: 0.5,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
  });
  const halo = useAnimation({
    keyframes: {
      "0%": { opacity: 0.35, transform: [{ scale: 0.8 }] },
      "50%": { opacity: 1, transform: [{ scale: 1.1 }] },
      "100%": { opacity: 0.7, transform: [{ scale: 1 }] },
    },
    duration: 1.4,
    timing: "ease-out",
    fill: "forwards",
  });
  const kind = model.kind ?? t(model.unitType === "phrase" ? "wordCard.kindPhrase" : "wordCard.kindWord");
  return (
    <Animated.View accessibilityLiveRegion="polite" style={[styles.card, rise]}>
      <Animated.View pointerEvents="none" style={[styles.halo, halo]} />
      <View style={styles.head}>
        <Text style={styles.headword}>{model.headword}</Text>
        <Text style={styles.kind}>{kind}</Text>
      </View>
      <View style={styles.translation}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{model.glossLanguage.toUpperCase()}</Text>
        </View>
        <Text style={styles.meaning}>{model.meaningInSentence}</Text>
      </View>
      {model.sentenceTranslation && (
        <View style={styles.sentenceBox}>
          <Text style={styles.sentenceLabel}>{t("wordCard.inSentence")}</Text>
          <Text style={styles.sentence}>{model.sentenceTranslation}</Text>
        </View>
      )}
      {model.note && <Text style={styles.note}>{model.note}</Text>}
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" style={[styles.button, styles.secondary]} onPress={onKnown}>
          <Text style={styles.secondaryText}>{t("wordCard.known")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={[styles.button, styles.primary]} onPress={onLearning}>
          <Text style={styles.primaryText}>{t("wordCard.learning")}</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 16,
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    gap: 10,
    boxShadow: "0 -10px 40px rgba(0,0,0,.45), 0 -2px 30px rgba(242,200,121,.12)",
  },
  halo: { position: "absolute", left: "50%", top: -24, marginLeft: -70, width: 140, height: 48, borderRadius: 70, backgroundImage: HALO_GLOW },
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  headword: { fontFamily: fonts.readingMedium, fontSize: 26, color: colors.accentHigh },
  kind: { fontSize: 12, color: colors.textMuted },
  translation: { flexDirection: "row", alignItems: "center", gap: 10 },
  badge: { paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6, backgroundColor: colors.chip },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.chipText },
  meaning: { flex: 1, fontFamily: fonts.display, fontSize: 22 },
  sentenceBox: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.inputSurface, gap: 4 },
  sentenceLabel: { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: colors.accentDim },
  sentence: { fontSize: 14, lineHeight: 20.3, color: colors.reading },
  note: { fontSize: 13, color: colors.textMuted },
  buttons: { flexDirection: "row", gap: 10, marginTop: 4 },
  button: { flex: 1, minHeight: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  primary: { backgroundColor: colors.accent },
  secondary: { borderWidth: 1, borderColor: colors.cardBorder },
  primaryText: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.onAccent },
  secondaryText: { fontFamily: fonts.uiMedium, fontSize: 15 },
});
