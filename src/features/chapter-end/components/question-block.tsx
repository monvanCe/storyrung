import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fontSizes, fonts, radii, spacing } from "@/core/shared/theme";
import { Button, Text } from "@/core/shared/ui";

interface Props {
  questions: ChapterQuestion[];
  onComplete: (answers: { questionId: string; chosenIndex: number }[]) => void;
}

// Sorular tek tek sorulur; seçilince doğru/yanlış renklenir. Son soru cevaplanınca cevaplar bir kez bildirilir.
export function QuestionBlock({ questions, onComplete }: Props) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ questionId: string; chosenIndex: number }[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const question = questions[index];
  const isLast = index === questions.length - 1;
  const done = isLast && picked !== null;
  const correct = answers.filter((answer, position) => answer.chosenIndex === questions[position].answerIndex).length;

  const pick = (choice: number) => {
    if (picked !== null) return;
    const next = [...answers, { questionId: question.id, chosenIndex: choice }];
    setPicked(choice);
    setAnswers(next);
    if (isLast) onComplete(next);
  };

  const advance = () => {
    setIndex(index + 1);
    setPicked(null);
  };

  return (
    <View style={styles.block}>
      <Text variant="title" style={styles.prompt}>
        {question.prompt}
      </Text>
      {question.options.map((option, position) => {
        const isAnswer = position === question.answerIndex;
        const state = picked === null ? null : isAnswer ? "right" : position === picked ? "wrong" : null;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ disabled: picked !== null, selected: picked === position }}
            onPress={() => pick(position)}
            style={[styles.option, state === "right" && styles.right, state === "wrong" && styles.wrong]}
          >
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}
      <Text variant="caption" color="textMuted">
        {done
          ? t("chapterEnd.score", { correct, total: questions.length })
          : t("chapterEnd.questionCount", { index: index + 1, total: questions.length })}
      </Text>
      {picked !== null && !isLast && <Button variant="secondary" label={t("chapterEnd.nextQuestion")} onPress={advance} />}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.sm },
  prompt: { marginHorizontal: spacing.sm, marginBottom: spacing.xs },
  option: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: spacing.lg - 2,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.lg - 4,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  optionText: { fontFamily: fonts.uiMedium, fontSize: fontSizes.body },
  right: { backgroundColor: colors.success, borderColor: colors.successBorder },
  wrong: { backgroundColor: colors.danger, borderColor: colors.dangerBorder },
});
