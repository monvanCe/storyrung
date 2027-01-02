import { useNavigation } from "expo-router";
import { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { useSession } from "@/core/shared/session";
import { backgrounds, fonts } from "@/core/shared/theme";
import { Screen, Text } from "@/core/shared/ui";
import { BOOKS_PER_RUNG } from "@/shared/ladder";
import { useLevelFlow } from "../hooks/use-level-flow";
import { LadderArt } from "./ladder-art";
import { NeutralSection } from "./neutral-section";
import { QuizSection } from "./quiz-section";
import { ResultSection } from "./result-section";
import { SuggestSection } from "./suggest-section";

// Merdiven sekmesi (LevelUp): öneri yokken ilerleme ve elle seçim; öneri varken quiz; geçti / geçemedi.
// Quiz, geçti ve geçemedi adımlarında sekme çubuğu gizlenir.
export function LevelUpScreen() {
  const { t } = useTranslation();
  const { state: session } = useSession();
  const flow = useLevelFlow();
  const navigation = useNavigation();
  const hideTabs =
    flow.step === "quiz" || flow.step === "passed" || flow.step === "failed";
  useEffect(() => {
    navigation.setOptions({
      tabBarStyle: { display: hideTabs ? "none" : "flex" },
    });
  }, [navigation, hideTabs]);

  const level =
    flow.step === "passed" || flow.step === "failed" || flow.step === "quiz"
      ? flow.from
      : session.level;
  const books = Math.min(BOOKS_PER_RUNG, flow.status?.booksEquivalent ?? 0);
  const passed = flow.step === "passed" && !flow.replaying;
  const lantern = passed && flow.target ? flow.target : level;
  const artLabel =
    passed && flow.target
      ? t("level.artPassed", { level: flow.target })
      : t("level.art", {
          level,
          state: t(books >= BOOKS_PER_RUNG ? "level.full" : "level.partial"),
        });

  return (
    <Screen background={backgrounds.levelUp}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t("level.title")}</Text>
        </View>
        <LadderArt
          level={level}
          filled={
            flow.step === "quiz" ||
            flow.step === "passed" ||
            flow.step === "failed"
              ? flow.fromFilled
              : books
          }
          lantern={lantern}
          lit={passed ? flow.target : null}
          label={artLabel}
        />
        {flow.step === "suggest" && flow.target && (
          <SuggestSection
            level={level}
            target={flow.target}
            books={books}
            taps={flow.status?.recentNewWordTaps ?? 0}
            busy={flow.busy}
            onStart={flow.startQuiz}
          />
        )}
        {flow.step === "neutral" && (
          <NeutralSection
            level={level}
            books={books}
            picking={flow.picking}
            picked={flow.pick}
            busy={flow.busy}
            onOpen={flow.openPicker}
            onPick={flow.setPick}
            onConfirm={flow.confirmPick}
            onCancel={flow.closePicker}
          />
        )}
        {flow.step === "quiz" && flow.quiz && (
          <QuizSection
            items={flow.quiz.items}
            index={flow.quiz.index}
            busy={flow.busy}
            onChoose={flow.choose}
            onNext={flow.finish}
          />
        )}
        {(flow.step === "passed" || flow.step === "failed") &&
          flow.result &&
          flow.quiz &&
          flow.target && (
            <ResultSection
              result={flow.result}
              items={flow.quiz.items}
              level={level}
              target={flow.target}
              replaying={flow.replaying}
              onReplay={flow.replay}
            />
          )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  header: { paddingTop: 22, paddingHorizontal: 20 },
  title: { fontFamily: fonts.display, fontSize: 22 },
});
