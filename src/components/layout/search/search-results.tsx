import { useTranslations } from "next-intl";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { isSupportedResult } from "@/hooks/use-search-logic";
import type { SearchResult } from "@/orval_api/model";
import { SearchItemList } from "./search-item-list";
import { SearchSuggestions } from "./search-suggestions";
import styles from "./search.module.css";

type Props = {
  results: SearchResult[] | null;
  pending: boolean;
  posterURL: string;
};

export function SearchResults({ results, pending, posterURL }: Props) {
  const t = useTranslations("Search");
  const { data: saved, setData } = useLocalStorage<SearchResult[]>(
    "recent_search",
    [],
  );

  const recent = saved.filter(isSupportedResult);
  const items = results ?? recent;

  function remember(item: SearchResult) {
    const others = recent.filter(
      (entry) => entry.key !== item.key || entry.type !== item.type,
    );
    setData([item, ...others].slice(0, 3));
  }

  return (
    <div
      className={`custom-scrollbar ${styles.results}`}
      aria-live="polite"
      aria-busy={pending}
    >
      {!pending &&
        (results?.length === 0 ? (
          <p className="text-ts-fg-muted text-center">{t("notFound")}</p>
        ) : items.length ? (
          <SearchItemList
            title={results ? t("result") : t("recent")}
            posterURL={posterURL}
            items={items}
            onChoose={remember}
          />
        ) : (
          <SearchSuggestions />
        ))}
    </div>
  );
}
