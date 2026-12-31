import Svg, { Path } from "react-native-svg";
import { colors } from "../theme";

interface Props {
  paths: string[];
  size?: number;
  color?: string;
  strokeWidth?: number;
  viewBox?: string;
}

// Çizgi (stroke) tabanlı ikonları path listesinden çizer; renk ve boyut dışarıdan gelir.
export function DynamicSvg({
  paths,
  size = 24,
  color = colors.text,
  strokeWidth = 1.8,
  viewBox = "0 0 24 24",
}: Props) {
  return (
    <Svg width={size} height={size} viewBox={viewBox} fill="none" accessibilityElementsHidden>
      {paths.map((d) => (
        <Path key={d} d={d} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </Svg>
  );
}
