import { StyleSheet, View } from "react-native";
import { colors } from "@/core/shared/theme";

// Alt karartma: metin kartın ve sayfanın altında okunur kalsın diye 330 px (sayfa açıkken 520 px) gradyan.
export function ReaderFade({ tall }: { tall: boolean }) {
  const solid = tall ? colors.fadeSolidSheet : colors.fadeSolid;
  return (
    <View
      pointerEvents="none"
      style={[styles.fade, { height: tall ? 520 : 330, backgroundImage: `linear-gradient(${colors.fadeClear}, ${solid} ${tall ? 25 : 30}%)` }]}
    />
  );
}

const styles = StyleSheet.create({ fade: { position: "absolute", left: 0, right: 0, bottom: 0 } });
