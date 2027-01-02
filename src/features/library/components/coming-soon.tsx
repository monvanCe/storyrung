import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, LanternGlow, Text } from "@/core/shared/ui";
import { localizedText } from "@/shared/categories";
import { useCategoryNotify } from "../hooks/use-category-notify";

// "Yakında" boş durumu: nefes alan fener, açıklama ve açılıp kapanan "Haber ver" düğmesi.
export function ComingSoon({ category }: { category: Category }) {
  const { t, language } = useTranslation();
  const notify = useCategoryNotify(category.id);
  const requested = notify.isPending ? !category.notifyRequested : category.notifyRequested;
  return (
    <View style={styles.wrap}>
      <LanternGlow />
      <Text style={styles.text}>{t("category.soonText", { title: localizedText(category.title, language) })}</Text>
      <Choice
        label={t(requested ? "category.notified" : "category.notify")}
        selected={requested}
        onPress={() => notify.mutate(!requested)}
        style={styles.button}
        selectedStyle={styles.buttonOn}
        labelStyle={styles.buttonLabel}
        selectedLabelStyle={styles.buttonLabelOn}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 26, marginHorizontal: 24, alignItems: "center", gap: 14 },
  text: { fontSize: 15, lineHeight: 23.25, textAlign: "center", color: colors.chipText },
  button: { minHeight: 50, paddingHorizontal: 22, borderRadius: 16, borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  buttonOn: { backgroundColor: colors.chipOn },
  buttonLabel: { fontFamily: fonts.uiSemiBold, fontSize: 15, color: colors.onAccent },
  buttonLabelOn: { color: colors.accentHigh },
});
