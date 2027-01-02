import { useInfiniteQuery } from "@tanstack/react-query";
import { getLibrary, getMyLibrary } from "../services/library-api";

// İmleçle sayfalanan liste; sayfalar tek diziye düzleştirilir.
function flatten(pages: Page<LibraryItem>[] | undefined): LibraryItem[] {
  return pages?.flatMap((page) => page.items) ?? [];
}

export function useMyLibrary(filter: MyLibraryFilter) {
  const query = useInfiniteQuery({
    queryKey: ["me-library", filter],
    queryFn: ({ pageParam }) => getMyLibrary(filter, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  return { ...query, items: flatten(query.data?.pages) };
}

export function useCatalog(categoryId: string | null, level: CefrLevel, kind: CatalogKind) {
  const query = useInfiniteQuery({
    queryKey: ["library", categoryId, level, kind],
    queryFn: ({ pageParam }) => getLibrary({ categoryId, level, kind }, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  return { ...query, items: flatten(query.data?.pages) };
}
