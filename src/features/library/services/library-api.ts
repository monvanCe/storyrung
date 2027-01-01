import { http } from "@/core/shared/api";

export function getLibrary(
  categoryId: string | null,
  cursor: string | null,
): Promise<Page<LibraryItem>> {
  return http.get<Page<LibraryItem>>("/library", {
    query: { categoryId: categoryId ?? undefined, cursor: cursor ?? undefined },
  });
}

export function getMyLibrary(
  filter: MyLibraryFilter,
  cursor: string | null,
): Promise<Page<LibraryItem>> {
  return http.get<Page<LibraryItem>>("/me/library", {
    query: { filter, cursor: cursor ?? undefined },
  });
}

export function getCategory(id: string): Promise<CategoryDetail> {
  return http.get<CategoryDetail>(`/categories/${id}`);
}
