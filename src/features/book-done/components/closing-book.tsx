import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { colors } from "@/core/shared/theme";
import { cubicBezier, useAnimation } from "@/core/shared/ui";
import { COVER_LANTERN } from "../consts/book-done";

// Kitap: kapak kapanır (close), ışık parçası merdivene uçar (fly).
export function ClosingBook() {
  const close = useAnimation({
    keyframes: { from: { transform: [{ perspective: 600 }, { rotateY: "-150deg" }] }, to: { transform: [{ perspective: 600 }, { rotateY: "0deg" }] } },
    duration: 1.1,
    timing: cubicBezier(0.3, 0.8, 0.3, 1),
    delay: 0.3,
    fill: "both",
  });
  const fly = useAnimation({
    keyframes: {
      "0%": { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }, { scale: 1 }] },
      "15%": { opacity: 1 },
      "100%": { opacity: 0, transform: [{ translateX: 140 }, { translateY: -130 }, { scale: 0.5 }] },
    },
    duration: 1.2,
    timing: "ease-in",
    delay: 1.3,
    fill: "both",
  });
  return (
    <View style={styles.area} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.book}>
        <View style={[styles.face, styles.page]} />
        <Animated.View style={[styles.face, styles.cover, close]}>
          <Svg width={70} height={90} viewBox="0 0 44 58" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <Path d={COVER_LANTERN} stroke={colors.accent} strokeWidth={1.4} />
          </Svg>
        </Animated.View>
        <Animated.View style={[styles.fly, fly]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  area: { height: 330, justifyContent: "flex-end", alignItems: "center" },
  book: { width: 150, height: 200, marginBottom: 10 },
  face: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderTopLeftRadius: 4, borderBottomLeftRadius: 4, borderTopRightRadius: 10, borderBottomRightRadius: 10 },
  page: { backgroundColor: colors.pageCream, boxShadow: "0 20px 50px rgba(0,0,0,.5)" },
  cover: { backgroundColor: colors.lampBody, borderLeftWidth: 10, borderLeftColor: colors.coverSpine, alignItems: "center", justifyContent: "center", transformOrigin: "left center" },
  fly: { position: "absolute", left: 66, top: 70, width: 26, height: 10, borderRadius: 3, backgroundColor: colors.accentHigh, boxShadow: "0 0 16px rgba(242,200,121,.9)" },
});
