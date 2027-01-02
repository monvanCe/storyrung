import { Pressable, StyleSheet, type TextStyle } from "react-native";
import Animated from "react-native-reanimated";
import { colors } from "@/core/shared/theme";
import { useAnimation } from "@/core/shared/ui";

interface Props {
  text: string;
  textStyle: TextStyle;
  selected: boolean;
  isNew: boolean;
  showNewUnderline: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

// Dokunulabilir kelime: seçilince altın alt çizgi ink .45s ease-out ile soldan dolar, yazı parlar.
export function WordChip({ text, textStyle, selected, isNew, showNewUnderline, onPress, onLongPress }: Props) {
  const ink = useAnimation({
    keyframes: { from: { transform: [{ scaleX: 0 }] } },
    duration: 0.45,
    timing: "ease-out",
  });
  return (
    <Pressable accessibilityRole="button" delayLongPress={550} onPress={onPress} onLongPress={onLongPress} style={styles.word}>
      <Animated.Text
        style={[
          textStyle,
          isNew && showNewUnderline && styles.newWord,
          selected && styles.selected,
          { transitionProperty: "color", transitionDuration: "0.3s" } as never,
        ]}
      >
        {text}
      </Animated.Text>
      {selected && <Animated.View style={[styles.ink, ink]} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  word: { paddingHorizontal: 1, borderRadius: 3 },
  newWord: { textDecorationLine: "underline", textDecorationStyle: "dotted", textDecorationColor: colors.dottedUnderline },
  selected: { color: colors.accentHigh, textShadowColor: colors.inkGlow, textShadowRadius: 12, textShadowOffset: { width: 0, height: 0 } },
  ink: { position: "absolute", left: 1, right: 1, bottom: 0, height: 2, backgroundColor: colors.accent, transformOrigin: "left center" },
});
