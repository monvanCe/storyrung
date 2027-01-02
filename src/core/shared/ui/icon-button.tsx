import type { ReactNode } from "react";
import { Pressable, StyleSheet, type PressableProps } from "react-native";
import { sizes } from "../theme";

interface Props extends Omit<PressableProps, "children"> {
  accessibilityLabel: string;
  children: ReactNode;
}

export function IconButton({ children, style, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      style={(state) => [
        styles.base,
        state.pressed && styles.pressed,
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: sizes.touchTarget,
    height: sizes.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.8 },
});
