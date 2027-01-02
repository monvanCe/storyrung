import { Pressable, StyleSheet } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import { colors } from "../theme";

interface Props {
  value: boolean;
  onValueChange: (value: boolean) => void;
  accessibilityLabel: string;
}

// Panodaki anahtar: 52×32 yol, 24 px düğme; yol rengi .25 sn, düğme .3 sn cubic-bezier(.3,1.4,.5,1) ile kayar.
export function Toggle({ value, onValueChange, accessibilityLabel }: Props) {
  const reduce = useReducedMotion();
  const track = reduce ? undefined : { transitionProperty: "backgroundColor", transitionDuration: "0.25s" };
  const knob = reduce
    ? undefined
    : {
        transitionProperty: ["transform", "backgroundColor"],
        transitionDuration: ["0.3s", "0.25s"],
        transitionTimingFunction: [cubicBezier(0.3, 1.4, 0.5, 1), "ease"],
      };
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value }}
      onPress={() => onValueChange(!value)}
    >
      <Animated.View style={[styles.track, { backgroundColor: value ? colors.toggleOn : colors.segment }, track as never]}>
        <Animated.View
          style={[
            styles.knob,
            { backgroundColor: value ? colors.accent : colors.textMuted, transform: [{ translateX: value ? 20 : 0 }] },
            knob as never,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: { width: 52, height: 32, borderRadius: 16 },
  knob: { position: "absolute", top: 4, left: 4, width: 24, height: 24, borderRadius: 12 },
});
