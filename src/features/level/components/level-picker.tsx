import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Choice, Text } from "@/core/shared/ui";
import { LEVELS } from "../consts/level";

interface Props {
  picked: CefrLevel;
  busy: boolean;
  onPick: (level: CefrLevel) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

// Elle seviye seçimi: dört satır, seçili satır altın çerçeveli; "… seviyesine geç" ve "Vazgeç".
export function LevelPicker({ picked, busy, onPick, onConfirm, onCancel }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.list}>
        {LEVELS.map((level) => (
          <Choice
            key={level}
            label={t(`onboarding.level.${level}` as never)}
            selected={picked === level}
            onPress={() => onPick(level)}
            style={styles.row}
            selectedStyle={styles.rowOn}
            labelStyle={styles.name}
            selectedLabelStyle={styles.name}
          >
            <Text style={styles.code}>{level}</Text>
          </Choice>
        ))}
        <Text style={styles.note}>{t("level.pickNote")}</Text>
      </View>
      <View style={styles.actions}>
        <Button label={t("level.switchTo", { level: picked })} loading={busy} onPress={onConfirm} />
        <Button label={t("level.cancel")} variant="secondary" onPress={onCancel} style={styles.cancel} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24, gap: 8, marginTop: 12 },
  row: { minHeight: 52, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface, flexDirection: "row-reverse", justifyContent: "flex-end", alignItems: "center", gap: 12 },
  rowOn: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  name: { fontFamily: fonts.uiMedium, fontSize: 14, color: colors.text, textAlign: "left", flex: 1 },
  code: { width: 36, fontFamily: fonts.display, fontSize: 18, color: colors.accent },
  note: { fontSize: 12, color: colors.textMuted },
  actions: { marginTop: "auto", paddingHorizontal: 16, paddingBottom: 30, gap: 10 },
  cancel: { minHeight: 48 },
});
