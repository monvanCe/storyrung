import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  questions: ChapterQuestion[];
  languageName: string; // cevapların dili ("İngilizce")
  onComplete: (answers: { questionId: string; chosenIndex: number }[]) => void;
}

// Sorular tek tek sorulur; seçilince doğru her zaman yeşil, seçilen yanlışsa kırmızı. Sorular arasında gidip gelinebilir.
export function QuestionBlock({ questions, languageName, onComplete }: Props) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const question = questions[index];
  const picked = picks[index] ?? null;
  const transition = reduce ? undefined : { transitionProperty: ["backgroundColor", "borderColor"], transitionDuration: "0.25s" };

  const pick = (choice: number) => {
    if (picked !== null) return;
    const next = { ...picks, [index]: choice };
    setPicks(next);
    if (Object.keys(next).length === questions.length) {
      onComplete(questions.map((item, position) => ({ questionId: item.id, chosenIndex: next[position] })));
    }
  };

  return (
    <View style={styles.block}>
      <Text style={styles.prompt}>{question.prompt}</Text>
      {question.options.map((option, position) => {
        const isAnswer = position === question.answerIndex;
        const state = picked === null ? null : isAnswer ? "right" : position === picked ? "wrong" : null;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ disabled: picked !== null, selected: picked === position }}
            onPress={() => pick(position)}
          >
            <Animated.View style={[styles.option, state === "right" && styles.right, state === "wrong" && styles.wrong, transition as never]}>
              <Text style={styles.optionText}>{option}</Text>
            </Animated.View>
          </Pressable>
        );
      })}
      <View style={styles.footer}>
        <Text style={styles.count}>{t("chapterEnd.questionCount", { index: index + 1, total: questions.length, language: languageName })}</Text>
        {questions.length > 1 && (
          <Pressable accessibilityRole="button" onPress={() => setIndex(index === questions.length - 1 ? index - 1 : index + 1)} style={styles.switch}>
            <Text style={styles.switchText}>{t(index === questions.length - 1 ? "chapterEnd.previousQuestion" : "chapterEnd.nextQuestion")}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingHorizontal: 16, gap: 8 },
  prompt: { marginHorizontal: 8, marginBottom: 2, fontFamily: fonts.reading, fontSize: 17, lineHeight: 24.65 },
  option: { minHeight: 48, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, justifyContent: "center" },
  optionText: { fontFamily: fonts.uiMedium, fontSize: 15 },
  right: { backgroundColor: colors.success, borderColor: colors.successBorder },
  wrong: { backgroundColor: colors.danger, borderColor: colors.dangerBorder },
  footer: { marginHorizontal: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  count: { flex: 1, fontSize: 12, color: colors.textMuted },
  switch: { minHeight: 36, justifyContent: "center" },
  switchText: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.accent },
});
