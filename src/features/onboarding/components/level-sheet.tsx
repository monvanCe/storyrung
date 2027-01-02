import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Button, Sheet, Text } from "@/core/shared/ui";
import { SELF_SELECT_LEVELS } from "../consts/onboarding";

const LevelRow = Animated.createAnimatedComponent(Pressable);

interface Props {
  visible: boolean;
  busy: boolean;
  onClose: () => void;
  onStart: (level: CefrLevel) => void;
}

// "Seviyemi biliyorum": testi atlayıp seviyeyi elle seçme. Değiştirme bağlantısı LevelUp'a (Merdiven sekmesi) gider.
export function LevelSheet({ visible, busy, onClose, onStart }: Props) {
  const { t } = useTranslation();
  const [level, setLevel] = useState<CefrLevel>("A2");
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <Text style={styles.title}>{t("onboarding.sheetTitle")}</Text>
      <Text style={styles.note}>
        {t("onboarding.sheetNote")}{" "}
        <Text accessibilityRole="link" onPress={() => router.push("/ladder")} style={styles.link}>
          {t("onboarding.sheetNoteLink")}
        </Text>
        .
      </Text>
      <View style={styles.levels}>
        {SELF_SELECT_LEVELS.map((code) => (
          <LevelRow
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
              <Text style={styles.sub}>{t(`onboarding.level.${code}.sub`)}</Text>
            </View>
          </LevelRow>
        ))}
      </View>
      <View style={styles.start}>
        <Button label={t("onboarding.startAt", { level })} loading={busy} onPress={() => onStart(level)} />
      </View>
      <Button variant="ghost" label={t("onboarding.backToTest")} onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 22 },
  note: { fontSize: 14, lineHeight: 20.3, color: colors.textMuted },
  link: { color: colors.accent },
  levels: { gap: 12 },
  row: {
    minHeight: 60,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.inputSurface,
    transitionProperty: ["borderColor", "backgroundColor"],
    transitionDuration: "0.25s",
  },
  rowActive: { borderColor: colors.accent, backgroundColor: colors.selected },
  code: { width: 44, fontFamily: fonts.display, fontSize: 20 },
  names: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.uiSemiBold, fontSize: 15 },
  sub: { fontSize: 12, color: colors.textMuted },
  start: { marginTop: 4 },
});
