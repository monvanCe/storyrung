import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Text, useAnimation } from "@/core/shared/ui";
import { numberAccusative } from "../utils/tr-numbers";
import { RECHECK_BOOKS } from "../consts/level";
import { AnswerReview } from "./answer-review";
import { TextLink } from "./text-link";

interface Props {
  result: QuizResult;
  items: QuizViewItem[];
  level: CefrLevel; // quiz öncesi seviye
  target: CefrLevel;
  replaying: boolean;
  onReplay: () => void;
}

function PassedHead({ target, title }: { target: CefrLevel; title: string }) {
  const pop = useAnimation({
    keyframes: { "0%": { transform: [{ scale: 0.6 }], opacity: 0 }, "60%": { transform: [{ scale: 1.15 }] }, "100%": { transform: [{ scale: 1 }], opacity: 1 } },
    duration: 0.6,
    timing: "ease-out",
    delay: 0.7,
    fill: "both",
  });
  return (
    <View style={styles.head}>
      <Animated.Text style={[styles.badge, pop]}>{target}</Animated.Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

// Sonuç: geçti (basamak yükselir, yeni hikaye daveti) ya da geçemedi (seviye aynı, yargılamayan dil).
export function ResultSection({ result, items, level, target, replaying, onReplay }: Props) {
  const { t } = useTranslation();
  const counts = { total: result.total, score: result.score, scoreAcc: numberAccusative(result.score) };
  if (result.passed) {
    return (
      <>
        <View style={styles.block}>
          {!replaying && <PassedHead target={target} title={t("level.passedTitle")} />}
          <Text style={styles.text}>{t("level.passedText", { ...counts, target, back: t(`level.to.${level}` as never) })}</Text>
        </View>
        <AnswerReview items={items} result={result} />
        <View style={styles.actions}>
          <Button label={t("level.firstStory", { level: target })} onPress={() => router.push("/new-story")} />
          <TextLink label={t("level.replay")} onPress={onReplay} muted size={14} />
        </View>
      </>
    );
  }
  return (
    <>
      <View style={styles.block}>
        <Text style={styles.title}>{t("level.failedTitle", { level: t(`level.at.${level}` as never) })}</Text>
        <Text style={styles.text}>{t("level.failedText", { ...counts, books: RECHECK_BOOKS })}</Text>
      </View>
      <AnswerReview items={items} result={result} />
      <View style={styles.actions}>
        <Button label={t("level.seeWords")} onPress={() => router.navigate("/words")} />
        <TextLink label={t("level.backToReading")} onPress={() => router.navigate("/")} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  block: { paddingTop: 18, paddingHorizontal: 24, gap: 12 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  badge: { fontFamily: fonts.display, fontSize: 40, lineHeight: 40, color: colors.accent },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28.8, flexShrink: 1 },
  text: { fontSize: 15, lineHeight: 23.25, color: colors.chipText },
  actions: { marginTop: "auto", paddingTop: 16, paddingHorizontal: 16, paddingBottom: 30, gap: 10 },
});
