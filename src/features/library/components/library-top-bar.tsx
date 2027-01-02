import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { fonts } from "@/core/shared/theme";
import { DynamicSvg, IconButton, Text } from "@/core/shared/ui";
import { BACK_ICON, SEARCH_ICON } from "../consts/library";

// Üst çubuk: geri oku, "Kütüphane" başlığı, kitap arama düğmesi (panoda hedefi tanımlı değil).
export function LibraryTopBar() {
  const { t } = useTranslation();
  return (
    <View style={styles.bar}>
      <IconButton accessibilityLabel={t("library.back")} onPress={() => (router.canGoBack() ? router.back() : router.navigate("/"))}>
        <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
      </IconButton>
      <Text style={styles.title}>{t("library.title")}</Text>
      <IconButton accessibilityLabel={t("library.search")} onPress={() => undefined}>
        <DynamicSvg paths={SEARCH_ICON} size={20} strokeWidth={2} />
      </IconButton>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingTop: 22, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 4 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 22 },
});
