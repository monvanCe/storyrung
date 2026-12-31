import { memo, useMemo } from "react";
import { Platform, Text as NativeText } from "react-native";
import { colors, fonts } from "@/core/shared/theme";
import {
  BASE_FONT_SIZE,
  LINE_HEIGHTS,
  READING_FONTS,
} from "../consts/reader-defaults";
import { buildSegments } from "../utils/build-segments";

interface Props {
  paragraph: Paragraph;
  newUnitIds: Set<string>;
  words: Map<string, UserWord>;
  settings: ReaderSettings;
  layout: ReadingLayout;
  selectedKey: string | null;
  reportingSentenceId: string | null;
  onTap: (segment: TextSegment) => void;
  onReport: (sentenceId: string) => void;
}

function ParagraphTextBase({
  paragraph,
  newUnitIds,
  words,
  settings,
  layout,
  selectedKey,
  reportingSentenceId,
  onTap,
  onReport,
}: Props) {
  const sentenceGroups = useMemo(
    () =>
      paragraph.sentences.map((sentence) =>
        buildSegments(sentence, newUnitIds, words),
      ),
    [paragraph, newUnitIds, words],
  );
  const fontSize = BASE_FONT_SIZE * settings.fontScale;

  return (
    <NativeText
      style={{
        fontFamily: layout.useSystemFont
          ? undefined
          : fonts[READING_FONTS[settings.readingFont]],
        writingDirection: layout.direction,
        textAlign: layout.direction === "rtl" ? "right" : "left",
        fontSize,
        lineHeight: fontSize * LINE_HEIGHTS[settings.lineHeight],
        color: colors.text,
      }}
    >
      {sentenceGroups.map((group) => (
        <NativeText
          key={group[0].sentenceId}
          onLongPress={() => onReport(group[0].sentenceId)}
          {...webContextMenu(() => onReport(group[0].sentenceId))}
          style={
            group[0].sentenceId === reportingSentenceId && styles.reporting
          }
        >
          {group.map((segment, position) => {
            const isLastInSentence = position === group.length - 1;
            const space = segment.trailingSpace || isLastInSentence ? " " : "";
            if (!segment.unit) return `${segment.text}${space}`;
            const selected = segment.key === selectedKey;
            return (
              <NativeText key={segment.key}>
                <NativeText
                  onPress={() => onTap(segment)}
                  style={[
                    segment.isNewInChapter &&
                      settings.showNewWordUnderline &&
                      styles.newWord,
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
      ))}
    </NativeText>
  );
}

// Web demosunda uzun basma yerine sağ tık (react-native-web Text'te onLongPress yok).
function webContextMenu(open: () => void): object {
  return Platform.OS === "web"
    ? {
        onContextMenu: (event: { preventDefault: () => void }) => {
          event.preventDefault();
          open();
        },
      }
    : {};
}

const styles = {
  newWord: {
    textDecorationLine: "underline",
    textDecorationStyle: "dotted",
    textDecorationColor: colors.accentDim,
  },
  reporting: { backgroundColor: colors.accentSurface },
  selected: {
    color: colors.accentHigh,
    textDecorationLine: "underline",
    textDecorationStyle: "solid",
    textDecorationColor: colors.accent,
  },
} as const;

export const ParagraphText = memo(ParagraphTextBase);
