import { Pressable, StyleSheet } from "react-native";
import { colors } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

interface Props {
  label: string;
  onPress: () => void;
  muted?: boolean;
  size?: number;
  minHeight?: number;
}

// Yazı düğmesi (altın bağlantı): zemin ve kenar yok.
export function TextLink({ label, onPress, muted = false, size = 15, minHeight = 48 }: Props) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress} style={[styles.link, { minHeight }]}>
      <Text style={{ fontSize: size, color: muted ? colors.textMuted : colors.accent, fontWeight: muted ? "500" : undefined }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({ link: { alignItems: "center", justifyContent: "center" } });
