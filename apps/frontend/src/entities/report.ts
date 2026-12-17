import { useQuery } from "@tanstack/react-query";
import type { Product, Report } from "@expim/contracts";
export function useRequest<T>(path: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ["analytics", path],
    queryFn: async ({ signal }): Promise<T> => {
      const response = await fetch("/api/analytics" + path, { signal });
      if (!response.ok) throw Error("HTTP " + response.status);
      return response.json();
    },
    retry: 1,
    staleTime: 60000,
  });
}
export function filterProducts(products: Product[], params: URLSearchParams) {
  const search = params.get("q")?.trim().toLowerCase() ?? "";
  const category = params.get("category"),
    filter = params.get("filter");
  return products.filter(
    (p) =>
      (!category || p.category === category) &&
      [p.sku, p.name, p.category].join(" ").toLowerCase().includes(search) &&
      (filter === "loss"
        ? p.profit < 0
        : filter === "profit"
          ? p.profit > 0
          : true),
  );
}
export type Update = (
  values: Record<string, string>,
  replace?: boolean,
) => void;
export const useCoverage = () =>
  useRequest<{ first: string | null; date: string | null }>("/latest");
export const useAnalyticsReport = (query: URLSearchParams, enabled: boolean) =>
  useRequest<Report>("?" + query, enabled);
