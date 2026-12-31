import { StyleSheet, View } from "react-native";
import { Screen } from "./screen";
import { Text } from "./text";

export function Placeholder({ name }: { name: string }) {
  return (
    <Screen>
      <View style={styles.center}>
        <Text variant="heading">{name}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ center: { flex: 1, alignItems: "center", justifyContent: "center" } });
