import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { backgrounds, colors, fonts } from "@/core/shared/theme";
import { Button, Screen, Text, useAnimation } from "@/core/shared/ui";
import { useFirstStory } from "../hooks/use-first-story";
import { FirstStoryCard } from "./first-story-card";
import { FirstStoryWord } from "./first-story-word";
import { StepBar } from "./step-bar";

const WORDS_PER_MINUTE = 120;

function HintBubble() {
  const { t } = useTranslation();
  const bob = useAnimation({
    keyframes: { "0%, 100%": { transform: [{ translateY: 0 }] }, "50%": { transform: [{ translateY: -4 }] } },
    duration: 2.4,
    timing: "ease-in-out",
    iterations: "infinite",
  });
  return (
    <Animated.View style={[styles.bubble, bob]}>
      <Svg width={18} height={22} viewBox="0 0 30 36">
        <Path d="M6 6 Q15 0 24 8" fill="none" stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" />
        <Path d="M9 10 L21 10 L25 26 L5 26 Z" fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
        <Ellipse cx={15} cy={26} rx={10} ry={3} fill={colors.accentHigh} />
      </Svg>
      <Text style={styles.bubbleText}>{t("firstStory.hint")}</Text>
    </Animated.View>
  );
}

// ReaderFirstStory: ilk hikâye, adım 3/3. İlk dokunuştan sonra "Hikayeyi bitir" görünür.
export function FirstStoryScreen() {
  const { t } = useTranslation();
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const story = useFirstStory(chapterId);
  const chapter = story.chapter;
  const finished = story.tapped && !story.picked;

  return (
    <Screen background={backgrounds.readerFirstStory}>
      <View style={styles.top}>
        <StepBar current={3} total={3} />
        {chapter && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {t("firstStory.badge", { level: chapter.level, minutes: Math.max(1, Math.ceil(chapter.wordCount / WORDS_PER_MINUTE)) })}
            </Text>
          </View>
        )}
      </View>
      {story.state.status === "error" && (
        <View style={styles.centered}>
          <Text>{t("error.NETWORK")}</Text>
          <Button label={t("common.retry")} onPress={story.reload} />
        </View>
      )}
      {chapter && (
        <>
          <View style={styles.head}>
            <Text style={styles.label}>{t("firstStory.label")}</Text>
            <Text style={styles.title}>{chapter.title}</Text>
          </View>
          {!story.tapped && <HintBubble />}
          <View style={styles.article}>
            {story.paragraphs.map((words, index) => (
              <View key={index} style={[styles.paragraph, index < story.paragraphs.length - 1 && styles.paragraphGap]}>
                {words.map((word) => {
                  const target = !!word.unitId && story.newUnits.has(word.unitId);
                  return (
                    <FirstStoryWord
                      key={word.key}
                      text={word.text}
                      spaceAfter={word.spaceAfter}
                      target={target}
                      on={story.picked?.key === word.key}
                      hint={story.hintKey === word.key && !story.tapped}
                      onPress={target ? () => story.pick(word) : undefined}
                    />
                  );
                })}
              </View>
            ))}
          </View>
          <View style={styles.notice}>
            <Text style={styles.noticeText}>{t("firstStory.notice")}</Text>
          </View>
        </>
      )}
      {story.card && <FirstStoryCard {...story.card} onContinue={story.close} />}
      {finished && (
        <View style={styles.finish}>
          <Button label={t("firstStory.finish")} onPress={() => router.replace("/first-rung")} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 26, paddingHorizontal: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  badge: { paddingVertical: 4, paddingHorizontal: 9, borderRadius: 10, backgroundColor: colors.accentSurface },
  badgeText: { fontSize: 12, color: colors.accentHigh },
  head: { paddingTop: 14, paddingHorizontal: 24, gap: 4 },
  label: { fontSize: 12, letterSpacing: 1.4, textTransform: "uppercase", color: colors.accentDim },
  title: { fontFamily: fonts.readingMedium, fontSize: 24 },
  bubble: {
    marginTop: 14,
    marginHorizontal: 24,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
  },
  bubbleText: { fontSize: 14, color: colors.accentHigh },
  article: { paddingTop: 16, paddingHorizontal: 24 },
  paragraph: { flexDirection: "row", flexWrap: "wrap" },
  paragraphGap: { marginBottom: 14 },
  notice: {
    marginTop: 14,
    marginHorizontal: 24,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.notice,
    borderWidth: 1,
    borderColor: colors.noticeBorder,
  },
  noticeText: { fontSize: 12, lineHeight: 17.4, color: colors.textMuted },
  centered: { alignItems: "center", gap: 16, marginTop: 60 },
  finish: { position: "absolute", left: 16, right: 16, bottom: 30 },
});
