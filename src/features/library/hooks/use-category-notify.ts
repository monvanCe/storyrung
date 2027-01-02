import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setCategoryNotify } from "../services/library-api";

// "Haber ver" düğmesi: açıp kapanan bir istek; kategori detayı tazelenir.
export function useCategoryNotify(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (notify: boolean) => setCategoryNotify(id, notify),
    onSuccess: () => client.invalidateQueries({ queryKey: ["category", id] }),
  });
}
