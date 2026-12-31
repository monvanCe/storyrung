import { QueryClient } from "@tanstack/react-query";

// Uzak listelerin (kütüphane, öneriler, kategoriler) önbelleği.
export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: false } },
});
