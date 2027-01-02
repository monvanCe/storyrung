import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { colors } from "../theme";
import { useAnimation } from "./motion";

const GLOW = "radial-gradient(closest-side, rgba(242,200,121,.4), rgba(242,200,121,0))";

// Boş durumların feneri: 120×120 alanda nefes alan halo (breathe 3.6s) ve 44×54 fener çizimi.
export function LanternGlow() {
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
    <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.glow, breathe]} />
      <Svg width={44} height={54} viewBox="0 0 28 34" style={styles.lantern}>
        <Path d="M10 2h8M14 2v4" stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" fill="none" />
        <Path d="M7 8h14l2 4v14l-2 4H7l-2-4V12z" fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
        <Ellipse cx={14} cy={19} rx={5} ry={7} fill={colors.accentHigh} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { width: 120, height: 120 },
  glow: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 60, backgroundImage: GLOW },
  lantern: { position: "absolute", left: 38, top: 33 },
});
