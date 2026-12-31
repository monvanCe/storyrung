import type { ReactNode } from "react";
import { Modal as NativeModal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radii, spacing } from "../theme";

interface Props {
  visible: boolean;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}

export function Sheet({ visible, onClose, closeLabel, children }: Props) {
  return (
    <NativeModal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.bottom}>
        <Pressable accessibilityLabel={closeLabel} style={StyleSheet.absoluteFill} onPress={onClose}>
          <View style={styles.backdrop} />
        </Pressable>
        <SafeAreaView edges={["bottom"]} style={styles.panel}>
          <View style={styles.handle} />
          {children}
        </SafeAreaView>
      </View>
    </NativeModal>
  );
}

const styles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: "flex-end" },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  panel: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderRaised,
    backgroundColor: colors.surface,
    gap: spacing.lg,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.segmentBorder,
  },
});
