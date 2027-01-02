import { memo, useMemo } from "react";
import { Pressable, StyleSheet, Text as NativeText, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import { colors, fonts } from "@/core/shared/theme";
import { LINE_HEIGHTS, READING_FONTS } from "../consts/reader-defaults";
import { buildChunks } from "../utils/build-chunks";
import { buildSegments } from "../utils/build-segments";
import { WordChip } from "./word-chip";

interface Props {
  paragraph: Paragraph;
  isLast: boolean;
  newUnitIds: Set<string>;
  words: Map<string, UserWord>;
  settings: ReaderSettings;
  layout: ReadingLayout;
  selectedKey: string | null;
  reportingSentenceId: string | null;
  onTap: (segment: TextSegment) => void;
  onReport: (sentenceId: string) => void;
}

function ReadingTextBase({ paragraph, isLast, newUnitIds, words, settings, layout, selectedKey, reportingSentenceId, onTap, onReport }: Props) {
  const reduce = useReducedMotion();
  const sentences = useMemo(
    () => paragraph.sentences.map((sentence) => ({ id: sentence.id, chunks: buildChunks(buildSegments(sentence, newUnitIds, words)) })),
    [paragraph, newUnitIds, words],
  );
  const textStyle = {
    fontFamily: layout.useSystemFont ? undefined : fonts[READING_FONTS[settings.readingFont]],
    fontSize: settings.fontSize,
    lineHeight: settings.fontSize * LINE_HEIGHTS[settings.lineHeight],
    color: colors.reading,
    writingDirection: layout.direction,
  } as const;
  const transition = reduce ? undefined : { transitionProperty: "backgroundColor", transitionDuration: "0.3s" };

  // Her kelime kendi görünümüdür (ink animasyonu için); öbekler satır sonunda sarılır.
  return (
    <View style={[styles.flow, layout.direction === "rtl" && styles.rtl, !isLast && styles.gap]}>
      {sentences.flatMap((sentence) =>
        sentence.chunks.map((chunk, position) => {
          const reporting = sentence.id === reportingSentenceId;
          return (
            <Animated.View
              key={`${sentence.id}:${position}`}
              style={[styles.chunk, { backgroundColor: reporting ? colors.reportHighlight : "transparent" }, transition as never]}
            >
              {chunk.map((segment) =>
                segment.unit ? (
                  <WordChip
                    key={segment.key}
                    text={segment.text}
                    textStyle={textStyle}
                    selected={segment.key === selectedKey}
                    isNew={segment.isNewInChapter}
                    showNewUnderline={settings.showNewWordUnderline}
                    onPress={() => onTap(segment)}
                    onLongPress={() => onReport(sentence.id)}
                  />
                ) : (
                  <Pressable key={segment.key} delayLongPress={550} onLongPress={() => onReport(sentence.id)}>
                    <NativeText style={textStyle}>{segment.text}</NativeText>
                  </Pressable>
                ),
              )}
              <NativeText style={textStyle}> </NativeText>
            </Animated.View>
          );
        }),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flow: { flexDirection: "row", flexWrap: "wrap" },
  rtl: { flexDirection: "row-reverse" },
  gap: { marginBottom: 16 },
  chunk: { flexDirection: "row" },
});

export const ReadingText = memo(ReadingTextBase);
