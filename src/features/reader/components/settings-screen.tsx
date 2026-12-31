import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import {
  colors,
  fonts,
  lampGradients,
  radii,
  spacing,
  type LampLevel,
} from "@/core/shared/theme";
import { DynamicSvg, IconButton, Screen, Text } from "@/core/shared/ui";
import {
  BASE_FONT_SIZE,
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
  LINE_HEIGHTS,
  PREVIEW_TEXT,
  READING_FONTS,
} from "../consts/reader-defaults";
import { useReadingLayout } from "../hooks/use-reading-layout";
import { useReaderSettings } from "../hooks/use-reader-settings";
import { ChoiceRow } from "./choice-row";

const BACK_ICON = ["M15 5l-7 7 7 7"];

function roundScale(value: number): number {
  return Math.round(value * 100) / 100;
}

export function ReaderSettingsScreen() {
  const { t } = useTranslation();
  const { settings, update } = useReaderSettings();
  const layout = useReadingLayout();
  const fontSize = BASE_FONT_SIZE * settings.fontScale;
  const progress =
    (settings.fontScale - FONT_SCALE_MIN) / (FONT_SCALE_MAX - FONT_SCALE_MIN);
  const lamp = settings.lampWarmth as LampLevel;

  return (
    <Screen gradient={lampGradients[lamp]}>
      <View style={styles.header}>
        <IconButton
          accessibilityLabel={t("reader.back")}
          onPress={() => router.back()}
        >
          <DynamicSvg paths={BACK_ICON} />
        </IconButton>
      </View>
      <Text
        style={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xl,
          fontFamily: layout.useSystemFont
            ? undefined
            : fonts[READING_FONTS[settings.readingFont]],
          writingDirection: layout.direction,
          fontSize,
          lineHeight: fontSize * LINE_HEIGHTS[settings.lineHeight],
        }}
      >
        {PREVIEW_TEXT}
      </Text>
      <View style={styles.panel}>
        <Text variant="heading">{t("readerSettings.title")}</Text>

        <View style={styles.sizeGroup}>
          <Text variant="caption" color="textMuted">
            {t("readerSettings.size")}
          </Text>
          <View style={styles.sizeRow}>
            <IconButton
              accessibilityLabel={t("readerSettings.smaller")}
              onPress={() =>
                update({
                  fontScale: Math.max(
                    FONT_SCALE_MIN,
                    roundScale(settings.fontScale - FONT_SCALE_STEP),
                  ),
                })
              }
            >
              <Text variant="body">A</Text>
            </IconButton>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.round(progress * 100)}%` },
                ]}
              />
            </View>
            <IconButton
              accessibilityLabel={t("readerSettings.bigger")}
              onPress={() =>
                update({
                  fontScale: Math.min(
                    FONT_SCALE_MAX,
                    roundScale(settings.fontScale + FONT_SCALE_STEP),
                  ),
                })
              }
            >
              <Text variant="title">A</Text>
            </IconButton>
          </View>
        </View>

        {!layout.useSystemFont && (
          <ChoiceRow
            label={t("readerSettings.font")}
            selected={settings.readingFont}
            onSelect={(readingFont) => update({ readingFont })}
            options={[
              { value: "literata", label: t("readerSettings.fontLiterata") },
              { value: "inter", label: t("readerSettings.fontInter") },
            ]}
          />
        )}
        <ChoiceRow
          label={t("readerSettings.lineHeight")}
          selected={settings.lineHeight}
          onSelect={(lineHeight) => update({ lineHeight })}
          options={[
            { value: "compact", label: t("readerSettings.compact") },
            { value: "normal", label: t("readerSettings.normal") },
            { value: "airy", label: t("readerSettings.airy") },
          ]}
        />
        <ChoiceRow
          label={t("readerSettings.lamp")}
          selected={settings.lampWarmth}
          onSelect={(lampWarmth) => update({ lampWarmth })}
          options={[
            { value: 0, label: t("readerSettings.lampOff") },
            { value: 0.5, label: t("readerSettings.lampSoft") },
            { value: 1, label: t("readerSettings.lampWarm") },
          ]}
        />
        <ChoiceRow
          label={t("readerSettings.newWordUnderline")}
          selected={settings.showNewWordUnderline}
          onSelect={(showNewWordUnderline) => update({ showNewWordUnderline })}
          options={[
            { value: true, label: t("readerSettings.on") },
            { value: false, label: t("readerSettings.off") },
          ]}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  panel: {
    marginTop: "auto",
    padding: spacing.xl,
    gap: spacing.lg,
    borderTopLeftRadius: radii.xl + 6,
    borderTopRightRadius: radii.xl + 6,
    borderTopWidth: 1,
    borderColor: colors.borderRaised,
    backgroundColor: colors.surface,
  },
  sizeGroup: { gap: spacing.sm },
  sizeRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  track: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.segment,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: colors.accent },
});
