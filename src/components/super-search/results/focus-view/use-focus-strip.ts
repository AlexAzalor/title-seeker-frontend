import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { useSearch } from "../../console/search-context";
import { searchMovies } from "../search-movies";

/**
 * Extend the filmstrip at either visible edge, including after a reload in
 * the middle of a search. Keep the viewport anchored when prepending posters.
 * @example const strip = useFocusStrip(movies, page, pages, size)
 */
export function useFocusStrip(
  initial: SuperSearchMovieOut[],
  page: number,
  pages: number,
  size: number,
) {
  const { params, pending } = useSearch();
  const [strip, setStrip] = useState({
    movies: initial,
    first: page,
    last: page,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const viewport = useRef<HTMLDivElement>(null);
  const previousFirst = useRef(page);
  const { movies, first, last } = strip;

  useLayoutEffect(() => {
    const area = viewport.current;
    const added = (previousFirst.current - first) * size;
    previousFirst.current = first;
    if (!area || added <= 0) return;
    // Measure the actual pitch including responsive gaps before the next paint.
    const anchor = area.children[added];
    const start = area.firstElementChild;
    if (anchor && start) {
      area.scrollLeft +=
        anchor.getBoundingClientRect().left -
        start.getBoundingClientRect().left;
    }
  }, [first, size]);

  useEffect(() => {
    const area = viewport.current;
    if (!area || pending || status !== "idle") return;
    const start = area.firstElementChild;
    const end = area.lastElementChild;
    if (!start || !end) return;
    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!active) return;
        const near = (node: Element) =>
          entries.some(
            (entry) => entry.target === node && entry.isIntersecting,
          );
        if (last < pages && near(end)) load(last + 1);
        else if (first > 1 && near(start)) load(first - 1);
      },
      { root: area, rootMargin: "0px 100%" },
    );

    function load(target: number) {
      active = false;
      observer.disconnect();
      setStatus("loading");
      const query = new URLSearchParams(params);
      query.delete("focus");
      query.set("page", String(target));
      // Preserve repeated filters when converting back to App Router params.
      const search = Object.fromEntries(
        Array.from(new Set(query.keys()), (name) => {
          const values = query.getAll(name);
          return [name, values.length === 1 ? values[0] : values];
        }),
      );
      searchMovies(search)
        .then(({ items }) => {
          if (!items.length) {
            setStatus("failed");
            return;
          }
          setStrip(
            target < first
              ? { movies: [...items, ...movies], first: target, last }
              : { movies: [...movies, ...items], first, last: target },
          );
          setStatus("idle");
        })
        .catch(() => setStatus("failed"));
    }

    if (last < pages) observer.observe(end);
    if (first > 1) observer.observe(start);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [pending, status, params, movies, first, last, pages]);

  return {
    viewport,
    movies,
    offset: (first - 1) * size,
    status,
    retry: () => setStatus("idle"),
  };
}
