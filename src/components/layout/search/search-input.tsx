import { LoaderCircle, SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { SupportedSearchType } from "@/hooks/use-search-logic";
import styles from "./search.module.css";

const placeholders = {
  movies: "searchByMovies",
  actors: "searchByActors",
  directors: "searchByDirectors",
  characters: "searchByCharacters",
} as const;

type Props = {
  tab: SupportedSearchType;
  value: string;
  pending: boolean;
  onSearch: (query: string) => void;
};

export function SearchInput({ tab, value, pending, onSearch }: Props) {
  const t = useTranslations("Search");
  const placeholder = t(placeholders[tab]);

  return (
    <label className={styles.field}>
      <SearchIcon className="size-[1.15em] shrink-0" strokeWidth={1.8} />
      <Input
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onSearch(event.target.value)}
        className="h-auto border-0 bg-transparent p-0 shadow-none focus-visible:outline-none"
      />
      {pending && (
        <LoaderCircle
          aria-hidden
          className="text-ts-fg-muted size-[1em] shrink-0 animate-spin"
        />
      )}
    </label>
  );
}
