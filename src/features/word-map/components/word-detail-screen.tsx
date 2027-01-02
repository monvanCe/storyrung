import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, ErrorState, IconButton, LoadingState, Screen, Text } from "@/core/shared/ui";
import { DEFAULT_ENCOUNTER_RULES } from "@/shared/word-progress";
import { BACK_ICON } from "../consts/word-detail";
import { useWordDetail } from "../hooks/use-word-detail";
import { EncounterCard } from "./encounter-card";
import { SeenSentence } from "./seen-sentence";
import { HiddenSentenceCard } from "./sentence-card";
import { WordHeading } from "./word-heading";

// Kelime detayı: anlam, çekimler, karşılaşma sayısı, geçtiği cümleler, sonraki geçiş ve gizli ipucu.
export function WordDetailScreen() {
  const { lemmaId } = useLocalSearchParams<{ lemmaId: string }>();
  const { t } = useTranslation();
  const { detail, word, mark } = useWordDetail(lemmaId);
  const knownAfter = DEFAULT_ENCOUNTER_RULES.knownAfter;
  const back = () => (router.canGoBack() ? router.back() : router.navigate("/words"));

  if (!detail.data) {
    return (
      <Screen background={backgrounds.wordDetail}>
        <View style={styles.header}>
          <IconButton accessibilityLabel={t("wordDetail.back")} onPress={back}>
            <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
          </IconButton>
        </View>
        {detail.isError ? (
          <ErrorState title={t("states.errorTitle")} text={t("states.errorText")} retryLabel={t("states.retry")} onRetry={() => detail.refetch()} otherLabel={t("states.downloads")} onOther={() => router.navigate("/library")} />
        ) : (
          <LoadingState label={t("states.loading")} />
        )}
      </Screen>
    );
  }

  const { unit, recentSentences, nextOccurrence } = detail.data;
  const known = word?.status === "known";
  const encounters = word?.encounters ?? 0;
  const kind = unit.pos?.split(" · ")[0] ?? "";
  const label = [t(known ? "wordDetail.known" : "wordDetail.learning"), kind].filter(Boolean).join(" · ");
  const next = nextOccurrence ? t("wordDetail.next", { index: nextOccurrence.chapterIndex, title: nextOccurrence.chapterTitle }) : null;
  const note = known ? null : [next, t("wordDetail.knownAfter", { count: knownAfter })].filter(Boolean).join(" ");
  const first = recentSentences[0];

  return (
    <Screen background={backgrounds.wordDetail}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconButton accessibilityLabel={t("wordDetail.back")} onPress={back}>
            <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
          </IconButton>
        </View>
        <WordHeading label={label} headword={unit.text} gloss={unit.baseGloss} badge={unit.glossLanguage.toUpperCase()} forms={unit.forms} />
        <EncounterCard encounters={encounters} total={knownAfter} note={note} />
        <Text style={styles.section}>{t("wordDetail.sentences")}</Text>
        <View style={styles.sentences}>
          {recentSentences.map((item, index) => (
            <SeenSentence key={`${item.chapterId}-${item.sentenceId}`} unitId={unit.id} item={item} seenAt={index === 0 ? (word?.lastSeenAt ?? null) : null} />
          ))}
          {nextOccurrence?.teaser && <HiddenSentenceCard teaser={nextOccurrence.teaser} meta={t("wordDetail.hidden", { index: nextOccurrence.chapterIndex })} />}
        </View>
        <View style={styles.actions}>
          <View style={styles.pair}>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: known }} onPress={() => mark("known")} style={[styles.button, known ? styles.on : styles.off]}>
              <Text style={known ? styles.onText : styles.offText}>{t("wordCard.known")}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: !known }} onPress={() => mark("learning")} style={[styles.button, known ? styles.off : styles.on]}>
              <Text style={known ? styles.offText : styles.onText}>{t("wordCard.learning")}</Text>
            </Pressable>
          </View>
          {first && (
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push({ pathname: "/read/[chapterId]", params: { chapterId: first.chapterId, sentenceId: first.sentenceId } })}
              style={styles.link}
            >
              <Text style={styles.linkText}>{t("wordDetail.goToSentence")}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1 },
  header: { paddingTop: 22, paddingHorizontal: 16 },
  section: { marginTop: 20, marginHorizontal: 24, marginBottom: 8, fontFamily: fonts.uiSemiBold, fontSize: 13, letterSpacing: 1.3, textTransform: "uppercase", color: colors.textMuted },
  sentences: { marginHorizontal: 16, gap: 8 },
  actions: { marginTop: "auto", paddingTop: 24, paddingHorizontal: 16, paddingBottom: 24, gap: 6 },
  pair: { flexDirection: "row", gap: 10 },
  button: { flex: 1, minHeight: 52, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  off: { borderColor: colors.cardBorder },
  on: { borderColor: colors.accent, backgroundColor: colors.accent },
  offText: { fontFamily: fonts.uiMedium, fontSize: 15 },
  onText: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.onAccent },
  link: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  linkText: { fontSize: 15, color: colors.accent },
});
