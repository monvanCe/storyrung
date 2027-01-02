import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { Text, cubicBezier, useAnimation } from "@/core/shared/ui";

interface Props {
  words: { unitId: string; text: string; meaning: string }[];
}

function WordCard({ text, meaning, index }: { text: string; meaning: string; index: number }) {
  // deal .55s: kart yukarıdan hafif dönerek yerine düşer; gecikme .1s'den başlayıp .12s artar.
  const deal = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 18 }, { rotate: "-4deg" }] } },
    duration: 0.55,
    timing: cubicBezier(0.2, 0.9, 0.3, 1.2),
    delay: 0.1 + index * 0.12,
    fill: "both",
  });
  return (
    <Animated.View style={[styles.card, deal]}>
      <Text style={styles.headword}>{text}</Text>
      <Text style={styles.meaning}>{meaning}</Text>
    </Animated.View>
  );
}

export function WordGrid({ words }: Props) {
  return (
    <View style={styles.grid}>
      {words.map((word, index) => (
        <WordCard key={word.unitId} text={word.text} meaning={word.meaning} index={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { paddingHorizontal: 16, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  card: { width: "48.6%", padding: 12, gap: 2, borderRadius: 16, borderWidth: 1, borderColor: colors.borderRaised, backgroundColor: colors.card },
  headword: { fontFamily: fonts.readingMedium, fontSize: 17, color: colors.accentHigh },
  meaning: { fontSize: 13, color: colors.chipText },
});
