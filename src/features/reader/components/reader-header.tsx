import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { DynamicSvg, IconButton, Text } from "@/core/shared/ui";
import { BACK_ICON } from "../consts/reader-defaults";

interface Props {
  chapterId: string;
  index: number | null;
  title: string;
  fraction: number;
}

// Üst çubuk (geri, "BÖLÜM N" + başlık, "Aa") ve altındaki 3 px ilerleme çubuğu.
export function ReaderHeader({ chapterId, index, title, fraction }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <View style={styles.bar}>
        <IconButton accessibilityLabel={t("reader.back")} onPress={() => (router.canGoBack() ? router.back() : router.navigate("/"))}>
          <DynamicSvg paths={BACK_ICON} size={22} strokeWidth={2} />
        </IconButton>
        <View style={styles.center}>
          {index !== null && <Text style={styles.label}>{t("reader.chapter", { index })}</Text>}
          <Text style={styles.title}>{title}</Text>
        </View>
        <IconButton accessibilityLabel={t("reader.settingsLabel")} onPress={() => router.push(`/read/${chapterId}/settings`)}>
          <Text style={styles.aa}>Aa</Text>
        </IconButton>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(fraction * 100)}%` }]} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bar: { paddingTop: 22, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  center: { alignItems: "center", gap: 2 },
  label: { fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: colors.textMuted },
  title: { fontFamily: fonts.display, fontSize: 16 },
  aa: { fontFamily: fonts.readingMedium, fontSize: 16 },
  track: { marginTop: 10, marginHorizontal: 24, height: 3, borderRadius: 2, backgroundColor: colors.segment },
  fill: { height: "100%", borderRadius: 2, backgroundColor: colors.accent },
});
