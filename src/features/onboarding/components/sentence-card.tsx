import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { Text, useAnimation } from "@/core/shared/ui";
import { splitSentence, type SentencePart } from "../utils/sentence-parts";

const SPACE = 19 * 0.27; // .27em, yazı boyutu 19

function Word({ part, index, tapped, onToggle }: { part: SentencePart; index: number; tapped: boolean; onToggle: (id: string) => void }) {
  const style = useAnimation({
    keyframes: { from: { opacity: 0, transform: [{ translateY: 6 }] } },
    duration: 0.5,
    timing: "ease-out",
    delay: 0.1 + index * 0.08,
    fill: "both",
  });
  const item = part.item;
  const line = tapped
    ? { borderBottomColor: colors.accent, borderStyle: "solid" as const }
    : item
      ? { borderBottomColor: colors.targetUnderline, borderStyle: "dotted" as const }
      : { borderBottomColor: "transparent", borderStyle: "solid" as const };
  const content = (
    <Animated.View style={[styles.word, { marginLeft: part.spaceBefore ? SPACE : 0 }, line, style]}>
      <Text style={[styles.text, tapped && styles.tapped]}>{part.text}</Text>
    </Animated.View>
  );
  if (!item) return content;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: tapped }} onPress={() => onToggle(item.lemmaId)}>
      {content}
    </Pressable>
  );
}

// Cümle kartı: kelimeler sırayla belirir (wordIn); yalnızca hedef kelimeler dokunulabilir.
export function SentenceCard({ sentence, tapped, onToggle }: { sentence: PlacementSentence; tapped: Set<string>; onToggle: (id: string) => void }) {
  return (
    <View style={styles.card}>
      {splitSentence(sentence).map((part, index) => (
        <Word key={`${sentence.id}-${index}`} part={part} index={index} tapped={!!part.item && tapped.has(part.item.lemmaId)} onToggle={onToggle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.segment,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  word: { borderBottomWidth: 2 },
  text: { fontFamily: fonts.reading, fontSize: 19, lineHeight: 33.25 },
  tapped: { color: colors.accentHigh },
});
