"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import {
  ArrowUpRight,
  Search as SearchIcon,
  SlidersHorizontal,
} from "lucide-react";

import {
  useSearchLogic,
  type SupportedSearchType,
} from "@/hooks/use-search-logic";
import { SearchType } from "@/orval_api/model";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SearchTabs } from "./search-tabs";
import { SearchInput } from "./search-input";
import { SearchResults } from "./search-results";
import styles from "./search.module.css";

type Props = { posterURL: string };

export function Search({ posterURL }: Props) {
  const t = useTranslations("Search");

  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-2 sm:mx-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            aria-label={t("search")}
            className="ts-surface-inset ts-radius-full text-ts-fg-muted h-10 w-full max-w-64 min-w-10 justify-start px-3 max-sm:max-w-30"
          >
            <SearchIcon />
            <span className="truncate">{t("search")}</span>
          </Button>
        </DialogTrigger>
        <DialogContent
          className={styles.dialog}
          overlayClassName="bg-ts-bg-deep/45 backdrop-blur-lg"
          closeLabel={t("close")}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            if (window.matchMedia("(max-width: 767px)").matches) {
              event.preventDefault();
              if (event.target instanceof HTMLElement) event.target.focus();
            }
          }}
        >
          <DialogTitle className="sr-only">{t("search")}</DialogTitle>
          <SearchPanel posterURL={posterURL} />
        </DialogContent>
      </Dialog>

      <Button
        asChild
        variant="cyan"
        className="ts-radius-xl shrink-0 max-lg:size-10 max-lg:p-0"
      >
        <Link href="/super-search" aria-label={t("super")}>
          <SlidersHorizontal />
          <span className="hidden lg:inline">{t("super")}</span>
        </Link>
      </Button>
    </div>
  );
}

function SearchPanel({ posterURL }: Props) {
  const t = useTranslations("Search");
  const [tab, setTab] = useState<SupportedSearchType>(SearchType.movies);
  const [query, setQuery] = useState("");
  const { results, pending } = useSearchLogic(tab, query);

  return (
    <>
      <SearchInput
        tab={tab}
        value={query}
        onSearch={setQuery}
        pending={pending}
      />
      <SearchTabs tab={tab} onChange={setTab} />
      <SearchResults
        results={results}
        pending={pending}
        posterURL={posterURL}
      />
      <div className={styles.footer}>
        <DialogClose asChild>
          <Button asChild variant="ghost" className={styles.advanced}>
            <Link href="/super-search">
              <SlidersHorizontal />
              {t("super")}
              <ArrowUpRight className="ml-auto" />
            </Link>
          </Button>
        </DialogClose>
      </div>
    </>
  );
}
