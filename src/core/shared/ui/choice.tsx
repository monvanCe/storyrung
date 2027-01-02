import type { ReactNode } from "react";
import { Pressable, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  role?: "button" | "tab";
  style: StyleProp<ViewStyle>; // kapalı hâlin kutusu
  selectedStyle: ViewStyle; // seçili hâlde üstüne binen renkler
  labelStyle: TextStyle; // kapalı hâlin yazısı
  selectedLabelStyle: TextStyle;
  children?: ReactNode; // etiketin yanındaki rozet
}

// Panodaki seçilebilir düğme (mod anahtarı, sekme, çip): zemin, kenar ve yazı rengi .25 sn geçişle değişir.
export function Choice({ label, selected, onPress, role = "button", style, selectedStyle, labelStyle, selectedLabelStyle, children }: Props) {
  const reduce = useReducedMotion();
  const transition = reduce
    ? undefined
    : { transitionProperty: ["backgroundColor", "borderColor", "color"], transitionDuration: "0.25s" };
  return (
    <Pressable accessibilityRole={role} accessibilityState={{ selected }} onPress={onPress} style={{ flexShrink: 0 }}>
      <Animated.View style={[style, selected && selectedStyle, transition as never]}>
        <Animated.Text style={[labelStyle, selected && selectedLabelStyle, transition as never]}>{label}</Animated.Text>
        {children}
      </Animated.View>
    </Pressable>
  );
}
