import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { useAnimation } from "@/core/shared/ui";

const SPACE = 5; // sözcükler arası normal boşluk

interface Props {
  text: string;
  spaceAfter: boolean;
  target: boolean; // noktalı alt çizgili (yeni) kelime
  on: boolean; // seçili: altın mürekkep çizgisi
  hint: boolean; // ilk dokunuştan önce halka ipucu
  onPress?: () => void;
}

// Kelime düğmesi (.w): noktalı çizgi, seçilince ink (.45s) ile altın çizgi soldan dolar; ipucu kelimesinde ring 1.8s sonsuz.
export function FirstStoryWord({ text, spaceAfter, target, on, hint, onPress }: Props) {
  const ink = useAnimation({ keyframes: { from: { transform: [{ scaleX: 0 }] } }, duration: 0.45, timing: "ease-out", fill: "both" });
  const glow = useAnimation({ keyframes: { from: { textShadowRadius: 0 } }, duration: 0.45, timing: "ease-out", fill: "both" });
  const ring = useAnimation({
    keyframes: { from: { boxShadow: "0 0 0 0 rgba(242,200,121,.55)" }, to: { boxShadow: "0 0 0 14px rgba(242,200,121,0)" } },
    duration: 1.8,
    timing: "ease-out",
    iterations: "infinite",
  });
  const body = (
    <Animated.View style={[styles.word, { marginRight: spaceAfter ? SPACE : 0 }, hint && !on ? ring : undefined]}>
      <Animated.Text style={[styles.text, on && styles.textOn, on && glow]}>{text}</Animated.Text>
      {target && !on && <View style={styles.dotted} />}
      {on && <Animated.View style={[styles.ink, ink]} />}
    </Animated.View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  word: { borderRadius: 4 },
  text: { fontFamily: fonts.reading, fontSize: 19, lineHeight: 32.68, color: colors.reading },
  textOn: { color: colors.accentHigh, textShadowColor: "rgba(242,200,121,.55)", textShadowRadius: 12 },
  dotted: { position: "absolute", left: 0, right: 0, bottom: 3, borderBottomWidth: 1, borderStyle: "dotted", borderBottomColor: colors.dottedUnderline },
  ink: { position: "absolute", left: 0, right: 0, bottom: 3, height: 2, backgroundColor: colors.accent, transformOrigin: "left center" },
});
