import { useQuery } from "@tanstack/react-query";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Choice, Text } from "@/core/shared/ui";
import { getWord } from "../services/word-api";
import { boldParts } from "../utils/bold-word";

interface Props {
  items: QuizViewItem[];
  index: number;
  busy: boolean;
  onChoose: (optionIndex: number) => void;
  onNext: () => void;
}

// Mini quiz: "Kelime n / N", hedef dilde cümle (sorulan kelime kalın), ana dilde dört şık ve "Sonucu gör".
export function QuizSection({ items, index, busy, onChoose, onNext }: Props) {
  const { t } = useTranslation();
  const item = items[index];
  const word = useQuery({ queryKey: ["word", item.lemmaId], queryFn: () => getWord(item.lemmaId), staleTime: Infinity, retry: false });
  const unit = word.data?.unit;
  const parts = boldParts(item.prompt, unit ? [unit.text, ...unit.forms] : []);
  const last = index === items.length - 1;
  return (
    <>
      <View style={styles.body}>
        <Text style={styles.count}>{t("level.quizCount", { index: index + 1, total: items.length })}</Text>
        <Text style={styles.prompt}>
          {parts.map((part, position) => (
            <Text key={position} style={part.bold ? styles.bold : undefined}>
              {part.text}
            </Text>
          ))}
        </Text>
        {item.options.map((option, optionIndex) => (
          <Choice
            key={`${item.lemmaId}-${optionIndex}`}
            label={option}
            selected={item.chosenIndex === optionIndex}
            onPress={() => onChoose(optionIndex)}
            style={styles.answer}
            selectedStyle={styles.answerOn}
            labelStyle={styles.answerText}
            selectedLabelStyle={styles.answerText}
          />
        ))}
      </View>
      <View style={styles.actions}>
        <Button label={last ? t("level.seeResult") : t("chapterEnd.nextQuestion")} loading={busy} onPress={onNext} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingTop: 14, paddingHorizontal: 20, gap: 10 },
  count: { fontSize: 13, color: colors.textMuted },
  prompt: { fontFamily: fonts.reading, fontSize: 17, lineHeight: 25.5, color: colors.chipText },
  bold: { fontFamily: fonts.readingMedium, color: colors.accentHigh },
  answer: { minHeight: 52, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, justifyContent: "center", alignItems: "flex-start" },
  answerOn: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  answerText: { fontFamily: fonts.uiMedium, fontSize: 16, color: colors.text },
  actions: { marginTop: "auto", paddingHorizontal: 20, paddingBottom: 30 },
});
