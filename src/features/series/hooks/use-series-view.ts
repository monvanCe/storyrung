import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSeries, getStoryDetail, setFollow } from "../services/series-api";

function fromSeries(detail: SeriesDetail): SeriesView {
  const { series } = detail;
  return {
    id: series.id,
    title: series.title,
    genre: series.genre,
    level: series.level,
    coverSeed: series.coverSeed,
    chapterCount: series.chapterCount,
    owner: series.owner,
    isSeries: true,
    status: series.status,
    nextChapterAt: series.nextChapterAt,
    following: detail.following,
    characterNames: detail.characters.map((character) => character.name),
    premise: detail.premise,
    chapters: detail.chapters,
  };
}

function fromStory(detail: StoryDetail): SeriesView {
  const { story } = detail;
  return {
    id: story.id,
    title: story.title,
    genre: story.genre,
    level: story.level,
    coverSeed: story.coverSeed,
    chapterCount: story.chapterCount,
    owner: story.owner,
    isSeries: false,
    status: "active",
    nextChapterAt: null,
    following: false,
    characterNames: [],
    premise: null,
    chapters: detail.chapters,
  };
}

export function useSeriesView(kind: "series" | "story", id: string) {
  const client = useQueryClient();
  const key = [kind, id];
  const query = useQuery({
    queryKey: key,
    queryFn: async () => (kind === "series" ? fromSeries(await getSeries(id)) : fromStory(await getStoryDetail(id))),
  });

  // Takip düğmesi anında döner; sunucu hata verirse eski değere geri alınır.
  const follow = useMutation({
    mutationFn: (next: boolean) => setFollow(id, next),
    onMutate: async (next) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<SeriesView>(key);
      if (previous) client.setQueryData<SeriesView>(key, { ...previous, following: next });
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) client.setQueryData(key, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["me-library"] }),
  });

  return { ...query, follow };
}
