import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "@/core/localization";
import { colors, fonts } from "@/core/shared/theme";
import { Sheet, Text } from "@/core/shared/ui";

interface ChoiceSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
}

function SheetTitle({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

function OutlineButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.outline}>
      <Text style={styles.outlineText}>{label}</Text>
    </Pressable>
  );
}

// İlk takipten sonra bildirim izni sorusu.
export function NotifySheet({ visible, onClose, onAccept }: { visible: boolean; onClose: () => void; onAccept: () => void }) {
  const { t } = useTranslation();
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <SheetTitle>{t("series.notifyTitle")}</SheetTitle>
      <Text style={styles.body}>{t("series.notifyText")}</Text>
      <Pressable accessibilityRole="button" onPress={onAccept} style={styles.primary}>
        <Text style={styles.primaryText}>{t("series.notifyAction")}</Text>
      </Pressable>
      <OutlineButton label={t("series.notNow")} onPress={onClose} />
    </Sheet>
  );
}

interface MenuProps extends ChoiceSheetProps {
  paused: boolean;
  onRequestNext: () => void;
  onTogglePause: () => void;
  onFinish: () => void;
  onDelete: () => void;
}

// Kişisel seri menüsü ("⋯"): sıradaki bölümü iste, duraklat/sürdür, bitir, hikayeyi sil.
export function SeriesMenuSheet({ visible, onClose, paused, onRequestNext, onTogglePause, onFinish, onDelete }: Omit<MenuProps, "title">) {
  const { t } = useTranslation();
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <SheetTitle>{t("series.menuTitle")}</SheetTitle>
      <View style={styles.list}>
        <Pressable accessibilityRole="button" onPress={onRequestNext} style={styles.item}>
          <Text style={styles.itemText}>
            {t("series.requestNext")}
            <Text style={styles.quota}>{` ${t("series.todayQuota")}`}</Text>
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onTogglePause} style={styles.item}>
          <Text style={styles.itemText}>{t(paused ? "series.resume" : "series.pause")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onFinish} style={styles.item}>
          <Text style={styles.itemText}>{t("series.finish")}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onDelete} style={[styles.item, styles.lastItem]}>
          <Text style={[styles.itemText, { color: colors.dangerBorder }]}>{t("series.delete")}</Text>
        </Pressable>
      </View>
      <OutlineButton label={t("common.close")} onPress={onClose} />
    </Sheet>
  );
}

// Hikayeyi silme onayı.
export function DeleteSheet({ visible, onClose, onConfirm }: { visible: boolean; onClose: () => void; onConfirm: () => void }) {
  const { t } = useTranslation();
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <SheetTitle>{t("series.deleteTitle")}</SheetTitle>
      <Text style={styles.body}>{t("series.deleteText")}</Text>
      <Pressable accessibilityRole="button" onPress={onConfirm} style={[styles.primary, styles.danger]}>
        <Text style={[styles.primaryText, { color: colors.onDanger }]}>{t("series.deleteConfirm")}</Text>
      </Pressable>
      <OutlineButton label={t("series.cancel")} onPress={onClose} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontSize: 21, lineHeight: 26.25 },
  body: { fontSize: 14, lineHeight: 21, color: colors.chipText },
  primary: { minHeight: 52, borderRadius: 16, backgroundColor: colors.accent, alignItems: "center", justifyContent: "center" },
  primaryText: { fontFamily: fonts.uiSemiBold, fontSize: 16, color: colors.onAccent },
  danger: { backgroundColor: colors.dangerBorder },
  outline: { minHeight: 46, borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder, alignItems: "center", justifyContent: "center" },
  outlineText: { fontFamily: fonts.uiMedium, fontSize: 15 },
  list: { borderRadius: 16, backgroundColor: colors.inputSurface, overflow: "hidden" },
  item: { minHeight: 50, paddingHorizontal: 16, justifyContent: "center", borderBottomWidth: 1, borderBottomColor: colors.navBorder },
  lastItem: { borderBottomWidth: 0 },
  itemText: { fontFamily: fonts.uiMedium, fontSize: 15 },
  quota: { fontSize: 12, color: colors.textMuted },
});
