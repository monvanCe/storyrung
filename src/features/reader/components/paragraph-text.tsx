import { memo, useMemo } from "react";
import { Text as NativeText } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import { BASE_FONT_SIZE, LINE_HEIGHTS, READING_FONTS } from "../consts/reader-defaults";
import { buildSegments } from "../utils/build-segments";

interface Props {
  paragraph: Paragraph;
  newUnitIds: Set<string>;
  words: Map<string, UserWord>;
  settings: ReaderSettings;
  selectedKey: string | null;
  onTap: (segment: TextSegment) => void;
}

function ParagraphTextBase({ paragraph, newUnitIds, words, settings, selectedKey, onTap }: Props) {
  const segments = useMemo(
    () => paragraph.sentences.flatMap((sentence) => buildSegments(sentence, newUnitIds, words)),
    [paragraph, newUnitIds, words],
  );
  const fontSize = BASE_FONT_SIZE * settings.fontScale;

  return (
    <NativeText
      style={{
        fontFamily: fonts[READING_FONTS[settings.readingFont]],
        fontSize,
        lineHeight: fontSize * LINE_HEIGHTS[settings.lineHeight],
        color: colors.text,
      }}
    >
      {segments.map((segment, position) => {
        const isLast = position === segments.length - 1;
        const isSentenceEnd = !isLast && segments[position + 1].sentenceId !== segment.sentenceId;
        const space = segment.trailingSpace || isSentenceEnd ? " " : "";
        if (!segment.unit) return `${segment.text}${space}`;
        const selected = segment.key === selectedKey;
        return (
          <NativeText key={segment.key}>
            <NativeText
              onPress={() => onTap(segment)}
              style={[
                segment.isNewInChapter && settings.showNewWordUnderline && styles.newWord,
                selected && styles.selected,
              ]}
            >
              {segment.text}
            </NativeText>
            {space}
          </NativeText>
        );
      })}
    </NativeText>
  );
}

const styles = {
  newWord: {
    textDecorationLine: "underline",
    textDecorationStyle: "dotted",
    textDecorationColor: colors.accentDim,
  },
  selected: {
    color: colors.accentHigh,
    textDecorationLine: "underline",
    textDecorationStyle: "solid",
    textDecorationColor: colors.accent,
  },
} as const;

export const ParagraphText = memo(ParagraphTextBase);
