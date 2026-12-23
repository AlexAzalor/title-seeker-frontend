"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
  type PropsWithChildren,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { hasSearchFilters } from "@/lib/utils";
import type { FilterEnum } from "@/orval_api/model";
import { categories, selections, type Catalog } from "./query";

type Layout = { order: FilterEnum[]; view: "grid" | "list" | "posterWall" };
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
  const params = useMemo(() => new URLSearchParams(query), [query]);
  const active = useMemo(() => selections(params, catalog), [params, catalog]);
  const results = hasSearchFilters(Object.fromEntries(params));
  const [picker, setPicker] = useState<FilterEnum | "all" | null>(null);
  const [layout, setLayout] = useState(defaultLayout);

  useEffect(() => {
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
        setLayout({
          order,
          view:
            saved.view === "list" || saved.view === "posterWall"
              ? saved.view
              : "grid",
        });
      }
    } catch {
      /* Storage may be disabled. */
    }
  }, []);

  function saveLayout(patch: Partial<Layout>) {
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
    edit(next);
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
    ...layout,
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
