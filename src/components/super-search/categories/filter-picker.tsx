import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Ban, Check, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  ItemsSelector,
  type ItemFields,
} from "@/components/my-custom-ui/items-list-selector";
import type { FilterEnum } from "@/orval_api/model";
import { supportsExclusion, toggleValue } from "../console/query";
import { useSearch } from "../console/search-context";
import { icons, useCategoryName } from "./category-icons";
import styles from "../console/search.module.css";

type Option = ItemFields & { category: FilterEnum; value: string };
const BATCH = 60;

export function FilterPicker() {
  const { picker, setPicker } = useSearch();

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        document.querySelector('[role="dialog"]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input, textarea, [contenteditable]"))
      )
        return;
      event.preventDefault();
      setPicker("all");
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [setPicker]);

  return (
    <Dialog open={!!picker} onOpenChange={(open) => !open && setPicker(null)}>
      {picker && <PickerContent scope={picker} />}
    </Dialog>
  );
}

/**
 * Match the entire bilingual catalog before limiting the rendered commands.
 * Composite keys distinguish people and values present in several categories.
 * @example <PickerContent scope="all" />
 */
function PickerContent({ scope }: { scope: FilterEnum | "all" }) {
  const { catalog, order, active, change, setPicker } = useSearch();
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(BATCH);
  const t = useTranslations();
  const name = useCategoryName();
  const Icon = scope === "all" ? Search : icons[scope];
  const heading = scope === "all" ? t("SuperSearch.searchValues") : name(scope);
  const selected = active
    .filter((item) => item.category)
    .map((item) => `${item.category}:${item.key}`);
  const options = useMemo(() => {
    const values: Option[] = [];
    const search = query.trim().toLocaleLowerCase();
    for (const category of scope === "all" ? order : [scope]) {
      for (const item of catalog[category]) {
        if (
          search &&
          ![item.name, item.another_lang_name, item.key].some((text) =>
            text?.toLocaleLowerCase().includes(search),
          )
        )
          continue;
        values.push({
          ...item,
          category,
          key: `${category}:${item.key}`,
          value: item.key,
        });
      }
    }
    if (scope === "all")
      values.sort((a, b) => (b.movie_count ?? 0) - (a.movie_count ?? 0));
    return values;
  }, [scope, order, catalog, query]);

  function select(item: Option, exclude = false) {
    change((next) =>
      toggleValue(next, catalog, item.category, item.value, exclude),
    );
    setPicker(null);
  }

  return (
    <DialogContent
      className={`${styles.theme} ${styles.picker}`}
      data-category={scope}
      closeLabel={t("SuperSearch.close")}
      aria-describedby={undefined}
    >
      <DialogTitle className={styles.heading}>
        <Icon />
        {heading}
      </DialogTitle>
      <Command shouldFilter={false} label={heading}>
        <ItemsSelector
          items={options.slice(0, limit)}
          checkIconStyle={selected}
          emptyText={t("Filters.filterNotFound")}
          onSearchChange={(value) => {
            setQuery(value);
            setLimit(BATCH);
          }}
          onSelect={(item) => select(item)}
          renderItem={(item) => {
            const CategoryIcon = icons[item.category];
            const current = active.find(
              (entry) =>
                entry.category === item.category && entry.key === item.value,
            );
            const canExclude = supportsExclusion(item.category);
            return (
              <div className={styles.option} data-category={item.category}>
                <CategoryIcon />
                <span title={item.description}>
                  <strong>{item.name}</strong>
                  <small>
                    {name(item.category)}{" "}
                    {item.movie_count !== undefined && (
                      <b>{item.movie_count}</b>
                    )}
                  </small>
                </span>
                {[false, true].map((exclude) => {
                  const label = t(
                    exclude ? "SuperSearch.exclude" : "SuperSearch.include",
                  );
                  const unavailable = exclude && !canExclude;
                  return (
                    <Button
                      key={label}
                      variant="ghost"
                      disabled={unavailable}
                      aria-pressed={current?.excluded === exclude}
                      aria-label={`${label} · ${item.name}`}
                      className={styles.control}
                      onKeyDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        select(item, exclude);
                      }}
                    >
                      {current?.excluded === exclude ? (
                        <Check />
                      ) : exclude ? (
                        <Ban />
                      ) : (
                        <Plus />
                      )}
                      <span>{label}</span>
                    </Button>
                  );
                })}
              </div>
            );
          }}
          footer={
            options.length > limit && (
              <Button
                variant="ghost"
                className={styles.control}
                onKeyDown={(event) => event.stopPropagation()}
                onClick={() => setLimit(limit + BATCH)}
              >
                {t("SuperSearch.showMore", {
                  count: Math.min(BATCH, options.length - limit),
                })}
              </Button>
            )
          }
        />
      </Command>
      {(scope === "all" || !supportsExclusion(scope)) && (
        <small>{t("SuperSearch.excludeHint")}</small>
      )}
    </DialogContent>
  );
}
