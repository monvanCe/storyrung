import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts, lampBackground } from "@/core/shared/theme";
import { Choice, DynamicSvg, IconButton, Screen, Text, Toggle, cubicBezier, useAnimation } from "@/core/shared/ui";
import { useChapter } from "@/shared/chapter-download";
import {
  BACK_ICON,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  LINE_HEIGHTS,
  PREVIEW_TEXT,
  READING_FONTS,
} from "../consts/reader-defaults";
import { useReaderSettings } from "../hooks/use-reader-settings";
import { useReadingLayout } from "../hooks/use-reading-layout";
import { LampSlider } from "./lamp-slider";

const segment = StyleSheet.create({
  base: { minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  on: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  label: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.text },
  labelOn: { color: colors.accentHigh },
});

function SegmentRow<T extends string>({ options, selected, onSelect }: { options: { value: T; label: string; font?: string }[]; selected: T; onSelect: (value: T) => void }) {
  return (
    <View style={styles.segments}>
      {options.map((option) => (
        <View key={option.value} style={styles.slot}>
          <Choice
            label={option.label}
            selected={option.value === selected}
            onPress={() => onSelect(option.value)}
            style={segment.base}
            selectedStyle={segment.on}
            labelStyle={[segment.label, option.font ? { fontFamily: option.font } : null] as never}
            selectedLabelStyle={segment.labelOn}
          />
        </View>
      ))}
    </View>
  );
}

// Okuma ayarları: panodaki gibi arkada okuma metni, altta perdesiz alt sayfa.
export function ReaderSettingsScreen() {
  const { chapterId } = useLocalSearchParams<{ chapterId: string }>();
  const { t } = useTranslation();
  const { settings, update } = useReaderSettings();
  const layout = useReadingLayout();
  const { state } = useChapter(chapterId);
  const rise = useAnimation({
    keyframes: { from: { transform: [{ translateY: 120 }], opacity: 0 } },
    duration: 0.45,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
  });
  const lamp = lampBackground(settings.lamp);
  const textStyle = {
    fontFamily: layout.useSystemFont ? undefined : fonts[READING_FONTS[settings.readingFont]],
    writingDirection: layout.direction,
    fontSize: settings.fontSize,
    lineHeight: settings.fontSize * LINE_HEIGHTS[settings.lineHeight],
  };
  const barWidth = `${((settings.fontSize - FONT_SIZE_MIN) / (FONT_SIZE_MAX - FONT_SIZE_MIN)) * 100}%` as const;
  const lampWord = settings.lamp < 20 ? "lampOff" : settings.lamp < 60 ? "lampSoft" : "lampWarm";

  return (
    <Screen background={lamp.background} backgroundColor={lamp.backgroundColor}>
      <View style={styles.header}>
        <IconButton accessibilityLabel={t("readerSettings.backToReading")} onPress={() => router.back()}>
          <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
        </IconButton>
        <Text style={styles.title}>{state.status === "ready" ? state.data.title : ""}</Text>
        <View style={styles.spacer} />
      </View>
      <Animated.Text
        style={[styles.preview, textStyle, { transitionProperty: ["fontSize", "lineHeight"], transitionDuration: "0.35s" } as never]}
      >
        {PREVIEW_TEXT.map((part, index) =>
          typeof part === "string" ? (
            part
          ) : (
            <Text key={index} style={settings.showNewWordUnderline ? styles.newWord : undefined}>
              {part.word}
            </Text>
          ),
        )}
      </Animated.Text>

      <Animated.View style={[styles.sheet, rise]}>
        <View style={styles.handle} />
        <Text style={styles.sheetTitle}>{t("readerSettings.title")}</Text>

        <View style={styles.group}>
          <Text style={styles.label}>{t("readerSettings.size", { size: settings.fontSize })}</Text>
          <View style={styles.sizeRow}>
            <IconButton
              accessibilityLabel={t("readerSettings.smaller")}
              onPress={() => update({ fontSize: Math.max(FONT_SIZE_MIN, settings.fontSize - 1) })}
              style={styles.sizeButton}
            >
              <Text style={styles.smallA}>A</Text>
            </IconButton>
            <View style={styles.bar}>
              <Animated.View style={[styles.barFill, { width: barWidth, transitionProperty: "width", transitionDuration: "0.35s" } as never]} />
            </View>
            <IconButton
              accessibilityLabel={t("readerSettings.bigger")}
              onPress={() => update({ fontSize: Math.min(FONT_SIZE_MAX, settings.fontSize + 1) })}
              style={styles.sizeButton}
            >
              <Text style={styles.bigA}>A</Text>
            </IconButton>
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.label}>{t("readerSettings.lineHeight")}</Text>
          <SegmentRow
            selected={settings.lineHeight}
            onSelect={(lineHeight) => update({ lineHeight })}
            options={[
              { value: "compact", label: t("readerSettings.compact") },
              { value: "normal", label: t("readerSettings.normal") },
              { value: "airy", label: t("readerSettings.airy") },
            ]}
          />
        </View>

        {!layout.useSystemFont && (
          <View style={styles.group}>
            <Text style={styles.label}>{t("readerSettings.font")}</Text>
            <SegmentRow
              selected={settings.readingFont}
              onSelect={(readingFont) => update({ readingFont })}
              options={[
                { value: "literata", label: t("readerSettings.fontLiterata"), font: fonts.readingMedium },
                { value: "inter", label: t("readerSettings.fontInter"), font: fonts.uiMedium },
              ]}
            />
          </View>
        )}

        <View style={styles.group}>
          <Text style={styles.label}>{t("readerSettings.lampPercent", { percent: settings.lamp })}</Text>
          <LampSlider value={settings.lamp} onChange={(value) => update({ lamp: value })} accessibilityLabel={t(`readerSettings.${lampWord}`)} />
          <View style={styles.lampLabels}>
            <Text style={styles.lampLabel}>{t("readerSettings.lampOff")}</Text>
            <Text style={styles.lampLabel}>{t("readerSettings.lampSoft")}</Text>
            <Text style={styles.lampLabel}>{t("readerSettings.lampWarm")}</Text>
          </View>
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.switchTitle}>{t("readerSettings.newWordUnderline")}</Text>
            <Text style={styles.lampLabel}>{t("readerSettings.newWordUnderlineHint")}</Text>
          </View>
          <Toggle
            value={settings.showNewWordUnderline}
            onValueChange={(showNewWordUnderline) => update({ showNewWordUnderline })}
            accessibilityLabel={t("readerSettings.newWordUnderline")}
          />
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 22, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: fonts.display, fontSize: 16 },
  spacer: { width: 44 },
  preview: { margin: 0, paddingTop: 22, paddingHorizontal: 24, color: colors.reading, opacity: 0.9 },
  newWord: { textDecorationLine: "underline", textDecorationStyle: "dotted", textDecorationColor: colors.dottedUnderline },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.borderRaised,
    backgroundColor: colors.surface,
    boxShadow: "0 -16px 40px rgba(0, 0, 0, 0.5)",
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.cardBorder },
  sheetTitle: { fontFamily: fonts.display, fontSize: 20 },
  group: { gap: 8 },
  label: { fontSize: 13, color: colors.textMuted },
  sizeRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  sizeButton: { width: 48, height: 44, borderRadius: 12, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.inputSurface },
  smallA: { fontFamily: fonts.readingMedium, fontSize: 14 },
  bigA: { fontFamily: fonts.readingMedium, fontSize: 22 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.segment, overflow: "hidden" },
  barFill: { height: "100%", backgroundColor: colors.accent },
  segments: { flexDirection: "row", gap: 8 },
  slot: { flex: 1 },
  lampLabels: { flexDirection: "row", justifyContent: "space-between" },
  lampLabel: { fontSize: 12, color: colors.textMuted },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  switchText: { flex: 1, gap: 2 },
  switchTitle: { fontSize: 14 },
});
