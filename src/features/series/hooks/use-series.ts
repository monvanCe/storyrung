import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSeries, setFollow } from "../services/series-api";

export function useSeries(id: string) {
  const client = useQueryClient();
  const key = ["series", id];
  const query = useQuery({ queryKey: key, queryFn: () => getSeries(id) });

  // Takip düğmesi anında döner; sunucu hata verirse eski değere geri alınır.
  const follow = useMutation({
    mutationFn: (next: boolean) => setFollow(id, next),
    onMutate: async (next) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<SeriesDetail>(key);
      if (previous)
        client.setQueryData<SeriesDetail>(key, {
          ...previous,
          following: next,
        });
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) client.setQueryData(key, context.previous);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["me-library"] }),
  });

  return { ...query, follow };
}
