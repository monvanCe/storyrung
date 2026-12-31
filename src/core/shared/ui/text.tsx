import { Text as NativeText, type TextProps } from "react-native";
import { colors, fonts, fontSizes, letterSpacings, lineHeights } from "../theme";

type Variant = "display" | "heading" | "title" | "reading" | "body" | "label" | "caption";

const variants = {
  display: { fontFamily: fonts.display, fontSize: fontSizes.display, lineHeight: fontSizes.display * lineHeights.tight },
  heading: { fontFamily: fonts.display, fontSize: fontSizes.heading, lineHeight: fontSizes.heading * lineHeights.snug },
  title: { fontFamily: fonts.reading, fontSize: fontSizes.title, lineHeight: fontSizes.title * lineHeights.snug },
  reading: { fontFamily: fonts.reading, fontSize: fontSizes.bodyLarge, lineHeight: fontSizes.bodyLarge * 1.6 },
  body: { fontFamily: fonts.ui, fontSize: fontSizes.body, lineHeight: fontSizes.body * lineHeights.normal },
  label: {
    fontFamily: fonts.uiSemiBold,
    fontSize: fontSizes.label,
    letterSpacing: letterSpacings.label,
    textTransform: "uppercase",
  },
  caption: { fontFamily: fonts.ui, fontSize: fontSizes.caption, lineHeight: fontSizes.caption * lineHeights.normal },
} as const;

interface Props extends TextProps {
  variant?: Variant;
  color?: keyof typeof colors;
}

export function Text({ variant = "body", color = "text", style, ...rest }: Props) {
  return <NativeText {...rest} style={[variants[variant], { color: colors[color] }, style]} />;
}
