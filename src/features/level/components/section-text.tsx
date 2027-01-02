import { StyleSheet, View } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { Text } from "@/core/shared/ui";

// Merdivenin altındaki başlık ve paragraf.
export function SectionText({ title, text, size = 24 }: { title: string; text: string; size?: number }) {
  return (
    <View style={styles.block}>
      <Text style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.2 }}>{title}</Text>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingTop: 18, paddingHorizontal: 24, gap: 12 },
  text: { fontSize: 15, lineHeight: 23.25, color: colors.chipText },
});
