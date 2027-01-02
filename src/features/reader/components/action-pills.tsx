import { StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Choice, DynamicSvg } from "@/core/shared/ui";
import { DOWNLOAD_ICON } from "../consts/reader-defaults";

interface Props {
  easier: boolean;
  pinned: boolean;
  onEasier: () => void;
  onPinned: () => void;
}

// "Kolaylaştır" ve "Çevrimdışı sakla" hapları; açık hâlleri panodaki gibi renk değiştirir.
export function ActionPills({ easier, pinned, onEasier, onPinned }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Choice
        label={t(easier ? "reader.easierOn" : "reader.easier")}
        selected={easier}
        onPress={onEasier}
        style={styles.pill}
        selectedStyle={styles.easierOn}
        labelStyle={styles.label}
        selectedLabelStyle={styles.easierLabelOn}
      />
      <Choice
        label={t(pinned ? "reader.pinnedOn" : "reader.pin")}
        selected={pinned}
        onPress={onPinned}
        style={styles.pill}
        selectedStyle={styles.pinOn}
        labelStyle={styles.label}
        selectedLabelStyle={styles.pinLabelOn}
      >
        {!pinned && <DynamicSvg paths={DOWNLOAD_ICON} size={14} color={colors.chipText} strokeWidth={2} />}
      </Choice>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: 10, marginHorizontal: 20, flexDirection: "row", gap: 8 },
  pill: { minHeight: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.inputSurface, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6 },
  label: { fontFamily: fonts.uiMedium, fontSize: 13, color: colors.chipText },
  easierOn: { borderColor: colors.accent, backgroundColor: colors.chipOn },
  easierLabelOn: { color: colors.accentHigh },
  pinOn: { backgroundColor: colors.success },
  pinLabelOn: { color: colors.successText },
});
