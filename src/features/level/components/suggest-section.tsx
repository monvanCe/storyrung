import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { Button } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "@/shared/ladder";
import { QUIZ_SIZE_HINT } from "../consts/level";
import { SectionText } from "./section-text";
import { TextLink } from "./text-link";

interface Props {
  level: CefrLevel;
  target: CefrLevel;
  books: number;
  taps: number;
  busy: boolean;
  onStart: () => void;
}

// Öneri: basamak doldu, kısa quiz teklifi; "Şimdilik kalayım" seviyeyi değiştirmez.
export function SuggestSection({ level, target, books, taps, busy, onStart }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <SectionText
        title={t("level.suggestTitle", { level })}
        text={t("level.suggestText", { books: Math.min(books, BOOKS_PER_RUNG), taps, target: t(`level.to.${target}` as never), quiz: QUIZ_SIZE_HINT })}
      />
      <View style={styles.actions}>
        <Button label={t("level.startQuiz", { count: QUIZ_SIZE_HINT })} loading={busy} onPress={onStart} />
        <TextLink label={t("level.stay", { level: t(`level.at.${level}` as never) })} onPress={() => router.navigate("/")} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({ actions: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30, gap: 10 } });
