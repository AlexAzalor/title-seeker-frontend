import { useEffect, useRef } from "react";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { useSearch } from "../../console/search-context";
import { DEFAULT_ORDER, supportsRange } from "../../console/query";

/**
 * Match selected filters to server columns by type:key, preserving selection
 * order. Sort the entire result set while retaining horizontal scroll.
 * @example const { matches, viewport, sortColumn } = useComparison(movies)
 */
export function useComparison(movies: SuperSearchMovieOut[]) {
  const { params, active, change, pending } = useSearch();
  const viewport = useRef<HTMLDivElement>(null);
  // A new page or sort starts at the first row, keeping the same columns in view.
  useEffect(() => {
    viewport.current?.scrollTo?.({ top: 0, behavior: "instant" });
  }, [movies]);
  const available = new Set(
    movies.flatMap((movie) => Object.keys(movie.percentage_match ?? {})),
  );
  const matches = new Map<string, { name: string; scored: boolean }>();
  for (const item of active) {
    const id = `${item.category}:${item.key}`;
    if (item.category && !item.excluded && available.has(id))
      matches.set(id, {
        name: item.name,
        scored: supportsRange(item.category),
      });
  }
  const sort =
    params.get("sort_by") === "percentage_match"
      ? params.get("sort_filter")
      : params.get("sort_by");
  const desc = (params.get("sort_order") ?? DEFAULT_ORDER) === "desc";
  function sortColumn(key: string) {
    change((next) => {
      const percentage = matches.has(key);
      next.set("sort_by", percentage ? "percentage_match" : key);
      if (percentage) next.set("sort_filter", key);
      next.set(
        "sort_order",
        (
          sort === key
            ? !desc
            : percentage || key === "rating" || key === "my_rating"
        )
          ? "desc"
          : "asc",
      );
    });
  }
  return { viewport, matches, sort, desc, sortColumn, pending };
}
