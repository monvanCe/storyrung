import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Choice, Screen, Text, useAnimation, cubicBezier } from "@/core/shared/ui";
import { DOWN_BACKDROP, DOWN_CHOICES } from "../consts/level";
import { useLevelDown } from "../hooks/use-level-down";
import { DownLadder } from "./down-ladder";

// LevelDown: okuma sayfasının üstünde açılan alt sayfa. Karar hep kullanıcıda; "Tamam" her seçimde Main'e döner.
export function LevelDownScreen() {
  const { storyId } = useLocalSearchParams<{ storyId?: string }>();
  const { t } = useTranslation();
  const down = useLevelDown(storyId);
  const sheetUp = useAnimation({
    keyframes: { from: { transform: [{ translateY: 140 }], opacity: 0 } },
    duration: 0.5,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
  });
  const taps = down.status?.recentNewWordTaps ?? 0;
  const choices = DOWN_CHOICES.filter((choice) => choice !== "easier" || down.hasStory);
  const subtitle = (choice: (typeof DOWN_CHOICES)[number]) => {
    if (choice === "down") return t("levelDown.downSub", { level: t(`level.at.${down.lower}` as never) });
    if (choice === "stay") return t("levelDown.staySub");
    const base = t("levelDown.easierSub", { level: down.level });
    return down.personal ? `${base} ${t("levelDown.easierQuota", { count: down.easierLeft })}` : base;
  };
  const title = (choice: (typeof DOWN_CHOICES)[number]) =>
    choice === "down" ? t("levelDown.down", { level: t(`level.to.${down.lower}` as never) }) : choice === "easier" ? t("levelDown.easier") : t("levelDown.stay", { level: t(`level.at.${down.level}` as never) });

  return (
    <Screen backgroundColor={colors.background} background={`linear-gradient(${colors.background}, ${colors.background})`}>
      <View style={styles.page} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.backdrop}>
          {DOWN_BACKDROP.map((part, index) => (
            <Text key={index} style={part.hl ? styles.hl : undefined}>
              {part.text}
            </Text>
          ))}
        </Text>
      </View>
      <Animated.View style={[styles.sheet, sheetUp]}>
        <View style={styles.handle} />
        <View style={styles.top}>
          <DownLadder low={down.choice === "down"} label={t(down.choice === "down" ? "levelDown.artDown" : "levelDown.artStay", { level: down.level, lower: down.lower })} />
          <View style={styles.heading}>
            <Text style={styles.title}>{t("levelDown.title")}</Text>
            <Text style={styles.sub}>{t("levelDown.sub", { count: taps })}</Text>
          </View>
        </View>
        <View style={styles.options}>
          {choices.map((choice) => (
            <Choice
              key={choice}
              label={title(choice)}
              selected={down.choice === choice}
              onPress={() => down.setChoice(choice)}
              style={styles.option}
              selectedStyle={styles.optionOn}
              labelStyle={styles.optionTitle}
              selectedLabelStyle={styles.optionTitle}
            >
              <Text style={styles.optionSub}>{subtitle(choice)}</Text>
            </Choice>
          ))}
        </View>
        <Button label={t("levelDown.ok")} loading={down.busy} onPress={down.confirm} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingTop: 80, paddingHorizontal: 24, opacity: 0.35 },
  backdrop: { fontFamily: fonts.reading, fontSize: 19, lineHeight: 32.7 },
  hl: { color: colors.accentHigh, textDecorationLine: "underline", textDecorationColor: colors.accent },
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, paddingTop: 12, paddingHorizontal: 20, paddingBottom: 30, gap: 14, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.borderRaised, boxShadow: "0 -16px 40px rgba(0, 0, 0, 0.55)" },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.cardBorder },
  top: { flexDirection: "row", alignItems: "center", gap: 16 },
  heading: { flex: 1, gap: 6 },
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 25.2 },
  sub: { fontSize: 14, lineHeight: 20.3, color: colors.chipText },
  options: { gap: 8 },
  option: { width: "100%", minHeight: 56, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.inputSurface, gap: 2, alignItems: "flex-start" },
  optionOn: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  optionTitle: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.text },
  optionSub: { fontSize: 12, color: colors.textMuted },
});
