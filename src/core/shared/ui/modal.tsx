import type { ReactNode } from "react";
import { Modal as NativeModal, Pressable, StyleSheet, View } from "react-native";
import { colors, radii, spacing } from "../theme";

interface Props {
  visible: boolean;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}

export function Modal({ visible, onClose, closeLabel, children }: Props) {
  return (
    <NativeModal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={styles.center}>
        <Pressable accessibilityLabel={closeLabel} style={StyleSheet.absoluteFill} onPress={onClose}>
          <View style={styles.backdrop} />
        </Pressable>
        <View style={styles.card}>{children}</View>
      </View>
    </NativeModal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  card: {
    width: "100%",
    padding: spacing.xl,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.borderRaised,
    backgroundColor: colors.surface,
    gap: spacing.lg,
  },
});
