import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import Animated from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, DynamicSvg, Text, cubicBezier, useAnimation } from "@/core/shared/ui";
import { CLOSE_ICON } from "../consts/reader-defaults";
import { REPORT_REASONS } from "../consts/report-reasons";
import type { useReport } from "../hooks/use-report";

interface Props {
  sentence: string;
  report: ReturnType<typeof useReport>;
}

const THANKS_GLOW = "radial-gradient(closest-side, rgba(242,200,121,.5), rgba(242,200,121,0))";

function ThanksBlock({ onBack }: { onBack: () => void }) {
  const { t } = useTranslation();
  // thanks 1s ease-out both: ışık dairesi .5'ten 1.12'ye büyüyüp 1'e oturur.
  const thanks = useAnimation({
    keyframes: {
      "0%": { opacity: 0, transform: [{ scale: 0.5 }] },
      "60%": { opacity: 1, transform: [{ scale: 1.12 }] },
      "100%": { opacity: 0.85, transform: [{ scale: 1 }] },
    },
    duration: 1,
    timing: "ease-out",
    fill: "both",
  });
  return (
    <View style={styles.thanks}>
      <Animated.View style={[styles.thanksGlow, thanks]}>
        <Svg width={32} height={40} viewBox="0 0 28 34">
          <Path d="M10 2h8M14 2v4" stroke={colors.accentDim} strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d="M7 8h14l2 4v14l-2 4H7l-2-4V12z" fill={colors.lampBody} stroke={colors.accentDim} strokeWidth={1.5} />
          <Ellipse cx={14} cy={19} rx={5} ry={7} fill={colors.accentHigh} />
        </Svg>
      </Animated.View>
      <Text style={styles.title}>{t("report.thanks")}</Text>
      <Text style={styles.thanksBody}>{t("report.thanksBody")}</Text>
      <Pressable accessibilityRole="button" onPress={onBack} style={styles.back}>
        <Text style={styles.backText}>{t("report.back")}</Text>
      </Pressable>
    </View>
  );
}

// "Cümleyi bildir" sayfası: panodaki gibi perdesiz, okuma metninin altında sheetUp .5s ile açılır.
export function ReportSheet({ sentence, report }: Props) {
  const { t } = useTranslation();
  const rise = useAnimation({
    keyframes: { from: { transform: [{ translateY: 160 }], opacity: 0 } },
    duration: 0.5,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
  });
  if (report.sentenceId === null) return null;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.anchor} pointerEvents="box-none">
      <Animated.View accessibilityViewIsModal role="dialog" aria-label={t("report.dialog")} style={[styles.sheet, rise]}>
        <View style={styles.handle} />
        {report.sent ? (
          <ThanksBlock onBack={report.close} />
        ) : (
          <>
            <View style={styles.titleRow}>
              <Text style={[styles.title, styles.flex]}>{t("report.title")}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={t("common.close")} onPress={report.close} style={styles.close}>
                <DynamicSvg paths={CLOSE_ICON} size={20} color={colors.textMuted} strokeWidth={2} />
              </Pressable>
            </View>
            <Text style={styles.quote}>{`“${sentence}”`}</Text>
            <View style={styles.reasons}>
              {REPORT_REASONS.map((reason) => (
                <Choice
                  key={reason}
                  label={t(`report.${reason}`)}
                  selected={report.reason === reason}
                  onPress={() => report.setReason(reason)}
                  style={styles.reason}
                  selectedStyle={styles.reasonOn}
                  labelStyle={styles.reasonLabel}
                  selectedLabelStyle={styles.reasonLabelOn}
                />
              ))}
            </View>
            <Text style={styles.noteLabel}>{t("report.note")}</Text>
            <TextInput
              value={report.note}
              onChangeText={report.setNote}
              placeholder={t("report.notePlaceholder")}
              placeholderTextColor={colors.textSubtle}
              multiline
              numberOfLines={2}
              maxLength={500}
              style={styles.input}
            />
            {report.errorCode && <Text style={styles.noteLabel}>{t(`error.${report.errorCode}`)}</Text>}
            <Pressable accessibilityRole="button" disabled={report.sending} onPress={report.submit} style={[styles.send, report.sending && styles.sending]}>
              <Text style={styles.sendText}>{t("report.send")}</Text>
            </Pressable>
          </>
        )}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  anchor: { position: "absolute", left: 0, right: 0, bottom: 0 },
  sheet: {
    paddingTop: 12,
    paddingHorizontal: 20,
    paddingBottom: 30,
    gap: 14,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.borderRaised,
    backgroundColor: colors.surface,
    boxShadow: "0 -16px 40px rgba(0, 0, 0, 0.55)",
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.cardBorder },
  titleRow: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1 },
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 26.25 },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  quote: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: colors.inputSurface, fontFamily: fonts.reading, fontSize: 15, lineHeight: 22.5, color: colors.accentHigh },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  reason: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.inputSurface, justifyContent: "center" },
  reasonOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  reasonLabel: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.chipText },
  reasonLabelOn: { color: colors.onAccent },
  noteLabel: { fontSize: 13, color: colors.textMuted },
  input: { minHeight: 68, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.inputSurface, color: colors.text, fontFamily: fonts.ui, fontSize: 15, lineHeight: 22.5, textAlignVertical: "top" },
  send: { minHeight: 54, borderRadius: 16, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  sending: { opacity: 0.6 },
  sendText: { fontFamily: fonts.uiSemiBold, fontSize: 16, color: colors.onAccent },
  thanks: { alignItems: "center", gap: 12, paddingTop: 16, paddingBottom: 6 },
  thanksGlow: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center", backgroundImage: THANKS_GLOW },
  thanksBody: { fontSize: 14, color: colors.textMuted },
  back: { alignSelf: "stretch", minHeight: 52, borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, alignItems: "center", justifyContent: "center" },
  backText: { fontFamily: fonts.uiMedium, fontSize: 15 },
});
