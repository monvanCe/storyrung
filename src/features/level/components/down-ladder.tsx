import { StyleSheet, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import { colors } from "@/core/shared/theme";

interface Props {
  low: boolean; // fener alt basamağa iniyor mu
  label: string;
}

const EASE = cubicBezier(0.3, 1.3, 0.5, 1);

// Mini merdiven (64×84): üstte mevcut seviye basamağı, altta önerilen; fener alt basamağa iner ya da üstte kalır.
export function DownLadder({ low, label }: Props) {
  const reduce = useReducedMotion();
  const motion = reduce ? undefined : ({ transitionProperty: "top", transitionDuration: "0.8s", transitionTimingFunction: EASE } as never);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.art}>
      <View style={[styles.rail, { left: 6 }]} />
      <View style={[styles.rail, { right: 6 }]} />
      <View style={[styles.rung, { top: 22, backgroundColor: colors.segment }]} />
      <View style={[styles.rung, { top: 58, backgroundColor: colors.accent }]} />
      <Animated.View style={[styles.lantern, { top: low ? 38 : 2 }, motion]} />
    </View>
  );
}

const styles = StyleSheet.create({
  art: { width: 64, height: 84 },
  rail: { position: "absolute", top: 0, bottom: 0, width: 3, backgroundColor: colors.segmentBorder },
  rung: { position: "absolute", left: 9, right: 9, height: 6, borderRadius: 2 },
  lantern: { position: "absolute", left: 24, width: 14, height: 18, borderTopLeftRadius: 5, borderTopRightRadius: 5, borderBottomLeftRadius: 7, borderBottomRightRadius: 7, backgroundColor: colors.accent, boxShadow: "0 0 14px rgba(242, 200, 121, 0.7)" },
});
