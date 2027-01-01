import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts, radii, spacing } from "@/core/shared/theme";
import { Button, Sheet, Text } from "@/core/shared/ui";
import { SELF_SELECT_LEVELS } from "../consts/onboarding";

interface Props {
  visible: boolean;
  busy: boolean;
  onClose: () => void;
  onStart: (level: CefrLevel) => void;
}

// "Seviyemi biliyorum": testi atlayıp seviyeyi elle seçme. Değiştirme bağlantısı M7'de LevelUp'a bağlanır.
export function LevelSheet({ visible, busy, onClose, onStart }: Props) {
  const { t } = useTranslation();
  const [level, setLevel] = useState<CefrLevel>("A2");
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <Text variant="heading">{t("onboarding.sheetTitle")}</Text>
      <Text variant="body" color="textMuted">
        {t("onboarding.sheetNote")}
      </Text>
      <View style={styles.levels}>
        {SELF_SELECT_LEVELS.map((code) => (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected: level === code }}
            onPress={() => setLevel(code)}
            style={[styles.row, level === code && styles.rowActive]}
          >
            <Text style={styles.code} color="accent">
              {code}
            </Text>
            <View style={styles.names}>
              <Text style={styles.name}>{t(`onboarding.level.${code}`)}</Text>
              <Text variant="caption" color="textMuted">
                {t(`onboarding.level.${code}.sub`)}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Button label={t("onboarding.startAt", { level })} loading={busy} onPress={() => onStart(level)} />
      <Button variant="ghost" label={t("onboarding.backToTest")} onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  levels: { gap: spacing.sm },
  row: {
    minHeight: 60,
    paddingHorizontal: spacing.md + 2,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.inputSurface,
  },
  rowActive: { borderColor: colors.accent, backgroundColor: colors.accentSurface },
  code: { width: 44, fontFamily: fonts.display, fontSize: 20 },
  names: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.uiSemiBold },
});
