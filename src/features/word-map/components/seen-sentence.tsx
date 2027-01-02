import { useTranslation } from "@/core/localization";
import { useChapter, useStory } from "@/shared/chapter-download";
import { daysSince, sentenceParts } from "../utils/sentence-parts";
import { SentenceCard } from "./sentence-card";

interface Props {
  unitId: string;
  item: WordDetail["recentSentences"][number];
  seenAt: string | null; // yalnız son cümle için zaman gösterilir
}

function SentenceWithStory({ unitId, item, chapter, seenAt }: Props & { chapter: Chapter }) {
  const { t } = useTranslation();
  const story = useStory(chapter.storyId).state;
  const sentence = chapter.paragraphs.flatMap((paragraph) => paragraph.sentences).find((entry) => entry.id === item.sentenceId);
  const days = seenAt ? daysSince(seenAt) : null;
  const when = days === null ? null : days === 0 ? t("wordDetail.today") : days === 1 ? t("wordDetail.yesterday") : t("wordDetail.daysAgo", { count: days });
  const title = story.status === "ready" ? story.data.story.title : "";
  const meta = [title, t("wordDetail.chapter", { index: chapter.index }), when].filter(Boolean).join(" · ");
  return <SentenceCard parts={sentence ? sentenceParts(sentence, unitId) : [{ text: item.text, bold: false }]} meta={meta} />;
}

// Görülen cümle kartı: bölüm verisinden kelimeyi kalın işaretler, hikaye adı ve bölüm numarasını yazar.
export function SeenSentence(props: Props) {
  const chapter = useChapter(props.item.chapterId).state;
  if (chapter.status !== "ready") return <SentenceCard parts={[{ text: props.item.text, bold: false }]} meta="" />;
  return <SentenceWithStory {...props} chapter={chapter.data} />;
}
