"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
  useRef,
  useTransition,
  type PropsWithChildren,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { hasSearchFilters } from "@/lib/utils";
import { GalaxyMapFilterKind, type FilterEnum } from "@/orval_api/model";
import { categories, selections, validSortFilter, type Catalog } from "./query";

export const resultViews = [
  "grid",
  "list",
  "posterWall",
  "comparison",
  "heatmap",
  "focus",
] as const;
type Layout = { order: FilterEnum[]; view: (typeof resultViews)[number] };
export const usesComparison = (view: Layout["view"]) =>
  view === "comparison" || view === "heatmap";

const defaultLayout: Layout = { order: categories, view: "grid" };
const storageKey = "super-search-layout";

/**
 * Serialize optimistic edits to the same query the server reads. Keep the
 * user's local layout separate so clearing a search never resets it.
 * @example const { change } = useSearch(); change(p => p.set("size", "24"))
 */
function useSearchState(catalog: Catalog) {
  const router = useRouter();
  const current = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useOptimistic(current.toString());
  const [galaxy, setGalaxy] = useState<URLSearchParams | null>(null);
  const [galaxyOrder, setGalaxyOrder] = useState<FilterEnum[]>([]);
  const inGalaxy = galaxy !== null;
  const params = useMemo(
    () => galaxy ?? new URLSearchParams(query),
    [query, galaxy],
  );
  const active = useMemo(() => selections(params, catalog), [params, catalog]);
  const comparison = params.get("comparison") === "true";
  const results = hasSearchFilters(Object.fromEntries(params));
  const [picker, setPicker] = useState<FilterEnum | "all" | null>(null);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);
  const [layout, setLayout] = useState(defaultLayout);

  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    try {
      const saved: Layout | null = JSON.parse(
        localStorage.getItem(storageKey) ?? "null",
      );
      if (saved && Array.isArray(saved.order)) {
        const order = [
          ...new Set([
            ...saved.order.filter((k) => categories.includes(k)),
            ...categories,
          ]),
        ];
        if (usesComparison(saved.view) && !current.has("comparison")) {
          const next = new URLSearchParams(current.toString());
          next.set("comparison", "true");
          router.replace(`/super-search?${next}`, { scroll: false });
        }
        setLayout({
          order,
          view: resultViews.includes(saved.view) ? saved.view : "grid",
        });
      }
    } catch {
      /* Storage may be disabled. */
    }
  }, [current, router]);

  /**
   * Fork compatible filters into a local map session. Keep the search URL,
   * page, preferences and comparison settings untouched. @example toggleGalaxy()
   */
  function toggleGalaxy() {
    if (inGalaxy) {
      setGalaxy(null);
      return;
    }
    const next = new URLSearchParams();
    const seen = new Set<string>();
    for (const item of active) {
      const id = item.param + ":" + item.key;
      if (seen.has(id)) continue;
      seen.add(id);
      if (
        item.param === "rating" ||
        item.param === "duration" ||
        (item.category && Object.hasOwn(GalaxyMapFilterKind, item.category))
      )
        next.append(item.param, item.value);
    }
    setGalaxyOrder(
      layout.order.filter((kind) => Object.hasOwn(GalaxyMapFilterKind, kind)),
    );
    setGalaxy(next);
  }

  function saveLayout(patch: Partial<Layout>) {
    if (inGalaxy) {
      if (patch.order) setGalaxyOrder(patch.order);
      return;
    }
    const view = patch.view;
    if (view && usesComparison(view) !== comparison) {
      change((next) => {
        if (usesComparison(view)) next.set("comparison", "true");
        else {
          next.delete("comparison");
          if (["title", "duration"].includes(next.get("sort_by") ?? ""))
            next.delete("sort_by");
        }
      });
    } else if (view && view !== "focus" && layout.view === "focus") {
      // Other layouts need the server page containing the focused movie.
      const page = params.get("page");
      change((next) => {
        if (page) next.set("page", page);
      });
    }
    const next = { ...layout, ...patch };
    setLayout(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Use in-memory preferences. */
    }
  }

  function change(edit: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params);
    next.delete("page");
    next.delete("focus");
    edit(next);
    if (inGalaxy) {
      setGalaxy(next);
      return;
    }
    if (next.get("sort_by") !== "percentage_match") next.delete("sort_filter");
    else if (
      next.get("comparison") !== "true" ||
      !validSortFilter(next.get("sort_filter"), (key) => next.getAll(key))
    ) {
      next.delete("sort_filter");
      next.delete("sort_by");
    }
    const search = next.toString();
    if (search === query) return;
    startTransition(() => {
      setQuery(search);
      router.replace(search ? `/super-search?${search}` : "/super-search", {
        scroll: false,
      });
    });
  }

  return {
    catalog,
    active,
    params,
    results,
    pending,
    change,
    picker,
    setPicker,
    inGalaxy,
    toggleGalaxy,
    order: inGalaxy ? galaxyOrder : layout.order,
    view:
      usesComparison(layout.view) === comparison
        ? layout.view
        : comparison
          ? ("comparison" as const)
          : ("grid" as const),
    hiddenColumns,
    setHiddenColumns,
    saveLayout,
  };
}

const SearchContext = createContext<ReturnType<typeof useSearchState> | null>(
  null,
);

export function SearchProvider({
  catalog,
  children,
}: PropsWithChildren<{ catalog: Catalog }>) {
  const state = useSearchState(catalog);
  return (
    <SearchContext.Provider value={state}>{children}</SearchContext.Provider>
  );
}

export function useSearch() {
  const search = useContext(SearchContext);
  if (!search) throw new Error("SearchProvider missing");
  return search;
}
