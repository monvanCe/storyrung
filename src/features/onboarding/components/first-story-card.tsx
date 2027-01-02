import { StyleSheet, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Text, useAnimation } from "@/core/shared/ui";

interface Props {
  headword: string;
  kind: string | null;
  meaning: string;
  sentenceMeaning: string | null;
  onContinue: () => void;
}

// İlk hikâye anlam kartı: cardUp .5s cubic-bezier(.2,.9,.25,1); tek düğme "Okumaya devam".
export function FirstStoryCard({ headword, kind, meaning, sentenceMeaning, onContinue }: Props) {
  const { t } = useTranslation();
  const rise = useAnimation({
    keyframes: { from: { transform: [{ translateY: 60 }], opacity: 0 } },
    duration: 0.5,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
    fill: "both",
  });
  return (
    <Animated.View style={[styles.card, rise]}>
      <View style={styles.head}>
        <Text style={styles.headword}>{headword}</Text>
        {kind && <Text style={styles.kind}>{kind}</Text>}
      </View>
      <View style={styles.meaningRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>TR</Text>
        </View>
        <Text style={styles.meaning}>{meaning}</Text>
      </View>
      {sentenceMeaning && (
        <View style={styles.sentence}>
          <Text style={styles.sentenceLabel}>{t("firstStory.inSentence")}</Text>
          <Text style={styles.sentenceText}>{sentenceMeaning}</Text>
        </View>
      )}
      <Text style={styles.note}>{t("firstStory.cardNote")}</Text>
      <Button label={t("firstStory.continue")} onPress={onContinue} style={styles.button} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 16,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderRadius: 26,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 10,
    boxShadow: "0 -10px 40px rgba(0,0,0,.45), 0 -2px 30px rgba(242,200,121,.12)",
  },
  head: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  headword: { fontFamily: fonts.readingMedium, fontSize: 26, color: colors.accentHigh },
  kind: { fontSize: 12, color: colors.textMuted },
  meaningRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  badge: { paddingVertical: 3, paddingHorizontal: 6, borderRadius: 6, backgroundColor: colors.chip },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.textFaint },
  meaning: { flex: 1, fontFamily: fonts.display, fontSize: 22 },
  sentence: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 14, backgroundColor: colors.inputSurface, gap: 4 },
  sentenceLabel: { fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: colors.accentDim },
  sentenceText: { fontSize: 14, lineHeight: 20.3 },
  note: { fontSize: 13, color: colors.textFaint },
  button: { minHeight: 48, borderRadius: 14 },
});
