import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  searchActors,
  searchCharacters,
  searchDirectors,
  searchTitles,
} from "@/app/(app)/services/global-api";
import { SearchType, type SearchResult } from "@/orval_api/model";

const searchFunctions = {
  [SearchType.movies]: (query: string) =>
    searchTitles(query, SearchType.movies),
  [SearchType.actors]: searchActors,
  [SearchType.directors]: searchDirectors,
  [SearchType.characters]: searchCharacters,
};

export type SupportedSearchType = keyof typeof searchFunctions;

export function isSupportedResult(item: SearchResult) {
  return Object.hasOwn(searchFunctions, item.type);
}

/**
 * Search the active category after typing pauses. Ignore late responses when
 * the query changes, the category switches, or the dialog unmounts.
 * @example const { results, pending } = useSearchLogic("movies", "It");
 */
export function useSearchLogic(tab: SupportedSearchType, query: string) {
  const t = useTranslations("Search");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [pending, setPending] = useState(false);
  const term = query.trim();

  useEffect(() => {
    setResults(null);
    setPending(term.length >= 2);
    if (term.length < 2) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const response = await searchFunctions[tab](term);
        if (cancelled) return;

        if (response.status === 200 && response.data?.results) {
          setResults(response.data.results.filter(isSupportedResult));
        } else {
          toast.error(response.message || t("error"));
        }
      } catch {
        if (!cancelled) toast.error(t("error"));
      } finally {
        if (!cancelled) setPending(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, tab, t]);

  return { results, pending };
}
