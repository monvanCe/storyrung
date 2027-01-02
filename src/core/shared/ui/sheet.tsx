import type { ReactNode } from "react";
import { Modal as NativeModal, Pressable, StyleSheet, View } from "react-native";
import Animated, { cubicBezier } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";
import { useAnimation } from "./motion";

interface Props {
  visible: boolean;
  onClose: () => void;
  closeLabel: string;
  children: ReactNode;
}

// Panodaki alt sayfa: perde rgba(7,11,22,.7), köşe 28, sheetUp .5s cubic-bezier(.2,.9,.25,1).
export function Sheet({ visible, onClose, closeLabel, children }: Props) {
  const rise = useAnimation({
    keyframes: { from: { transform: [{ translateY: 160 }], opacity: 0 } },
    duration: 0.5,
    timing: cubicBezier(0.2, 0.9, 0.25, 1),
  });
  return (
    <NativeModal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      <View style={styles.bottom}>
        <Pressable accessibilityLabel={closeLabel} style={StyleSheet.absoluteFill} onPress={onClose}>
          <View style={styles.backdrop} />
        </Pressable>
        <Animated.View style={[styles.panel, rise]}>
          <SafeAreaView edges={["bottom"]} style={styles.inner}>
            <View style={styles.handle} />
            {children}
          </SafeAreaView>
        </Animated.View>
      </View>
    </NativeModal>
  );
}

const styles = StyleSheet.create({
  bottom: { flex: 1, justifyContent: "flex-end" },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  panel: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: colors.borderRaised,
    backgroundColor: colors.surface,
    boxShadow: "0 -16px 40px rgba(0,0,0,.55)",
  },
  inner: { paddingTop: 12, paddingHorizontal: 20, paddingBottom: 12, gap: 12 },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.cardBorder },
});
