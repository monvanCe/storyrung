import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, Text, useAnimation } from "@/core/shared/ui";

interface Props {
  from: string;
  to: string;
}

// "TR ━━━➜ EN": ışın 3 sn'de soluk ↔ parlak nefes alır (beam: opaklık .5↔1, scaleX .9↔1, köken sol).
export function BeamRow({ from, to }: Props) {
  const beam = useAnimation({
    keyframes: {
      "0%, 100%": { opacity: 0.5, transform: [{ scaleX: 0.9 }] },
      "50%": { opacity: 1, transform: [{ scaleX: 1 }] },
    },
    duration: 3,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={styles.code}>{from}</Text>
      <Animated.View style={[styles.beam, beam]} />
      <DynamicSvg paths={["M5 12h14M13 6l6 6-6 6"]} size={18} color={colors.accent} strokeWidth={2} />
      <Text style={styles.code}>{to}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 18, marginHorizontal: 24, flexDirection: "row", alignItems: "center", gap: 10 },
  code: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.accentHigh },
  beam: {
    flex: 1,
    height: 2,
    borderRadius: 1,
    transformOrigin: "left center",
    backgroundImage: `linear-gradient(90deg, ${colors.accent}, rgba(242,200,121,.15))`,
  },
});
