import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";

interface Props {
  label: string;
  headword: string;
  gloss: string;
  badge: string;
  forms: string[];
}

const GLOW = "rgba(242, 200, 121, 0.7)";

// Kelime başlığı bloğu: üst etiket, titreyen başlık (flick 3.2 s), "TR" rozetli anlam, çekimler.
export function WordHeading({ label, headword, gloss, badge, forms }: Props) {
  const flick = useAnimation({
    keyframes: {
      "0%, 100%": { textShadowColor: GLOW, textShadowRadius: 18 },
      "8%": { textShadowColor: "rgba(242, 200, 121, 0.2)", textShadowRadius: 4, opacity: 0.75 },
      "12%": { textShadowColor: "rgba(242, 200, 121, 0.8)", textShadowRadius: 22, opacity: 1 },
      "40%": { textShadowColor: "rgba(242, 200, 121, 0.55)", textShadowRadius: 14 },
      "44%": { opacity: 0.85 },
      "48%": { opacity: 1 },
    },
    duration: 3.2,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <Animated.Text style={[styles.headword, flick]}>{headword}</Animated.Text>
      <View style={styles.meaning}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
        <Text style={styles.gloss}>{gloss}</Text>
      </View>
      {forms.length > 0 && <Text style={styles.forms}>{forms.join(" · ")}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingTop: 8, paddingHorizontal: 24, gap: 6 },
  label: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.accentDim },
  headword: { fontFamily: fonts.readingMedium, fontSize: 46, color: colors.accentHigh, textShadowColor: GLOW, textShadowRadius: 18, textShadowOffset: { width: 0, height: 0 } },
  meaning: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: { paddingVertical: 3, paddingHorizontal: 6, borderRadius: 6, backgroundColor: colors.chip },
  badgeText: { fontFamily: fonts.uiSemiBold, fontSize: 11, color: colors.chipText },
  gloss: { fontFamily: fonts.display, fontSize: 22, flexShrink: 1 },
  forms: { fontSize: 13, color: colors.textMuted },
});
