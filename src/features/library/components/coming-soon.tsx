import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, Text, useAnimation } from "@/core/shared/ui";
import { localizedText } from "@/shared/categories";
import { LANTERN_BODY, LANTERN_TOP, SOON_GLOW } from "../consts/library";
import { useCategoryNotify } from "../hooks/use-category-notify";

// "Yakında" boş durumu: nefes alan fener, açıklama ve açılıp kapanan "Haber ver" düğmesi.
export function ComingSoon({ category }: { category: Category }) {
  const { t, language } = useTranslation();
  const notify = useCategoryNotify(category.id);
  const requested = notify.isPending ? !category.notifyRequested : category.notifyRequested;
  // breathe 3.6s ease-in-out sonsuz: daire hem solar hem büyür.
  const breathe = useAnimation({
    keyframes: {
      "0%, 100%": { opacity: 0.6, transform: [{ scale: 0.95 }] },
      "50%": { opacity: 1, transform: [{ scale: 1.05 }] },
    },
    duration: 3.6,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return (
    <View style={styles.wrap}>
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[styles.glow, breathe]} />
        <Svg width={44} height={54} viewBox="0 0 28 34" style={styles.lantern}>
          <Path d={LANTERN_TOP} stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d={LANTERN_BODY} fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
          <Ellipse cx={14} cy={19} rx={5} ry={7} fill={colors.accentHigh} />
        </Svg>
      </View>
      <Text style={styles.text}>{t("category.soonText", { title: localizedText(category.title, language) })}</Text>
      <Choice
        label={t(requested ? "category.notified" : "category.notify")}
        selected={requested}
        onPress={() => notify.mutate(!requested)}
        style={styles.button}
        selectedStyle={styles.buttonOn}
        labelStyle={styles.buttonLabel}
        selectedLabelStyle={styles.buttonLabelOn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 26, marginHorizontal: 24, alignItems: "center", gap: 14 },
  art: { width: 120, height: 120 },
  glow: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 60, backgroundImage: SOON_GLOW },
  lantern: { position: "absolute", left: 38, top: 33 },
  text: { fontSize: 15, lineHeight: 23.25, textAlign: "center", color: colors.chipText },
  button: { minHeight: 50, paddingHorizontal: 22, borderRadius: 16, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  buttonOn: { backgroundColor: colors.chipOn },
  buttonLabel: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.onAccent },
  buttonLabelOn: { color: colors.accentHigh },
});
