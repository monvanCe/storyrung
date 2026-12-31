import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useTranslation } from "@/core/localization";
import {
  colors,
  fonts,
  fontSizes,
  radii,
  sizes,
  spacing,
} from "@/core/shared/theme";
import { Button, Sheet, Text } from "@/core/shared/ui";
import { REPORT_REASONS } from "../consts/report-reasons";
import type { useReport } from "../hooks/use-report";

interface Props {
  sentence: string;
  report: ReturnType<typeof useReport>;
}

export function ReportSheet({ sentence, report }: Props) {
  const { t } = useTranslation();
  return (
    <Sheet
      visible={report.sentenceId !== null}
      onClose={report.close}
      closeLabel={t("common.close")}
    >
      {report.sent ? (
        <View style={styles.block}>
          <Text variant="heading" style={styles.center}>
            {t("report.thanks")}
          </Text>
          <Text color="textMuted" style={styles.center}>
            {t("report.thanksBody")}
          </Text>
          <Button
            variant="secondary"
            label={t("report.back")}
            onPress={report.close}
          />
        </View>
      ) : (
        <View style={styles.block}>
          <Text variant="heading">{t("report.title")}</Text>
          <Text variant="reading" color="accentHigh" style={styles.quote}>
            {`“${sentence}”`}
          </Text>
          <View style={styles.reasons}>
            {REPORT_REASONS.map((reason) => (
              <Pressable
                key={reason}
                accessibilityRole="button"
                accessibilityState={{ selected: report.reason === reason }}
                onPress={() => report.setReason(reason)}
                style={[
                  styles.reason,
                  report.reason === reason && styles.reasonOn,
                ]}
              >
                <Text
                  color={report.reason === reason ? "onAccent" : "textMuted"}
                >
                  {t(`report.${reason}`)}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text variant="caption" color="textMuted">
            {t("report.note")}
          </Text>
          <TextInput
            value={report.note}
            onChangeText={report.setNote}
            placeholder={t("report.notePlaceholder")}
            placeholderTextColor={colors.textSubtle}
            multiline
            maxLength={500}
            style={styles.input}
          />
          {report.errorCode && (
            <Text color="textMuted">{t(`error.${report.errorCode}`)}</Text>
          )}
          <Button
            label={t("report.send")}
            loading={report.sending}
            onPress={report.submit}
          />
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  block: { gap: spacing.md, paddingBottom: spacing.lg },
  center: { textAlign: "center" },
  quote: {
    padding: spacing.md,
    borderRadius: radii.lg - 4,
    backgroundColor: colors.inputSurface,
  },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  reason: {
    minHeight: sizes.touchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.md + 2,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.inputSurface,
  },
  reasonOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  input: {
    minHeight: 64,
    padding: spacing.md,
    borderRadius: radii.lg - 4,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.inputSurface,
    color: colors.text,
    fontFamily: fonts.ui,
    fontSize: fontSizes.body,
    textAlignVertical: "top",
  },
});
