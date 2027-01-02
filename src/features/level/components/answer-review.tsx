import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  items: QuizViewItem[];
  result: QuizResult;
}

// Quiz sonucu: her kelimede seçilen şık; doğruysa yeşil, yanlışsa kırmızı ve doğru şık yeşil. Üstte "N doğru".
export function AnswerReview({ items, result }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.wrap}>
      <Text style={styles.count}>{t("level.correctCount", { count: result.score })}</Text>
      {items.map((item) => {
        const correct = result.correct.find((entry) => entry.lemmaId === item.lemmaId)?.answerIndex ?? -1;
        const right = item.chosenIndex === correct;
        return (
          <View key={item.lemmaId} style={styles.row}>
            <Text style={styles.prompt}>{item.prompt}</Text>
            <View style={styles.answers}>
              {item.chosenIndex !== null && <Text style={[styles.chip, right ? styles.right : styles.wrong]}>{item.options[item.chosenIndex]}</Text>}
              {!right && correct >= 0 && <Text style={[styles.chip, styles.right]}>{item.options[correct]}</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 16, paddingHorizontal: 24, gap: 8 },
  count: { fontFamily: fonts.uiSemiBold, fontSize: 13, color: colors.textMuted, textAlign: "right" },
  row: { padding: 12, borderRadius: 14, backgroundColor: colors.surface, gap: 8 },
  prompt: { fontFamily: fonts.reading, fontSize: 14, lineHeight: 20, color: colors.chipText },
  answers: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, overflow: "hidden", fontSize: 14 },
  right: { backgroundColor: colors.success, borderColor: colors.successBorder },
  wrong: { backgroundColor: colors.danger, borderColor: colors.dangerBorder },
});
