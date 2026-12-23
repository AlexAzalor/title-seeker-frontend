"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";

import {
  useSearchLogic,
  type SupportedSearchType,
} from "@/hooks/use-search-logic";
import { SearchType } from "@/orval_api/model";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { CenteredModalContent } from "@/components/my-custom-ui/centered-modal/centered-modal";
import { SearchButton } from "./search-button/search-button";
import { SuperSearchButton } from "./super-search-button/super-search-button";
import { SearchTabs } from "./search-tabs";
import { SearchInput } from "./search-input";
import { SearchResults } from "./search-results";
import styles from "./search.module.css";

type Props = { posterURL: string };

export function Search({ posterURL }: Props) {
  const t = useTranslations("Search");

  return (
    <div className="@container flex min-w-0 flex-1 items-center justify-center gap-2 sm:gap-2.5 xl:max-w-93">
      <Dialog>
        <SearchButton label={t("search")} />
        <CenteredModalContent
          className={styles.dialog}
          overlayClassName="bg-ts-bg-deep/45 backdrop-blur-lg"
          closeLabel={t("close")}
          title={t("search")}
          titleClassName="sr-only"
          onOpenAutoFocus={(event) => {
            if (window.matchMedia("(max-width: 767px)").matches) {
              event.preventDefault();
              if (event.target instanceof HTMLElement) event.target.focus();
            }
          }}
        >
          <SearchPanel posterURL={posterURL} />
        </CenteredModalContent>
      </Dialog>

      <SuperSearchButton label={t("superShort")} />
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
