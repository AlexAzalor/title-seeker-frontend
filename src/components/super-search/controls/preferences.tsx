import { ArrowDown, ArrowUp, LayoutGrid, List } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SortBy, SortOrder } from "@/orval_api/model";
import {
  DEFAULT_ORDER,
  DEFAULT_SORT,
  PAGE_SIZES,
  resolvePageSize,
  supportsRange,
} from "../console/query";
import {
  resultViews,
  useSearch,
  usesComparison,
} from "../console/search-context";
import styles from "../console/search.module.css";

export function Choice({
  label,
  value,
  options,
  select,
  lit,
}: {
  label: string;
  value: string;
  options: [string, string][];
  lit?: boolean;
  select: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={select}>
      <SelectTrigger
        className={styles.control}
        aria-label={label}
        data-lit={lit || undefined}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(([key, name]) => (
          <SelectItem key={key} value={key}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function ViewSwitcher({
  view,
  onChange,
  compact = false,
}: {
  view: "list" | "grid";
  onChange: (view: "list" | "grid") => void;
  compact?: boolean;
}) {
  const t = useTranslations();
  return (
    <div className={styles.segments}>
      {(["grid", "list"] as const).map((mode) => {
        const Icon = mode === "grid" ? LayoutGrid : List;
        const label = t(`SuperSearch.${mode}`);
        return (
          <Button
            variant="ghost"
            className={styles.control}
            key={mode}
            aria-label={label}
            title={label}
            aria-pressed={mode === view}
            onKeyDown={(event) => event.stopPropagation()}
            onClick={() => onChange(mode)}
          >
            <Icon />
            {!compact && label}
          </Button>
        );
      })}
    </div>
  );
}

export function Preferences({ compact = false }: { compact?: boolean }) {
  const { params, change, view, saveLayout, active } = useSearch();
  const t = useTranslations();
  const sort = params.get("sort_by") ?? DEFAULT_SORT;
  const order = params.get("sort_order") ?? DEFAULT_ORDER;
  const update = (key: string, value: string) =>
    change((p) => p.set(key, value));
  const descending = order === SortOrder.desc;
  const compactPageOption = view === "heatmap" || view === "focus";
  const viewSelect = (
    <Choice
      label={t("SuperSearch.view")}
      value={view}
      lit={compactPageOption}
      options={resultViews.map((mode) => [mode, t(`SuperSearch.${mode}`)])}
      select={(mode) => {
        const selected = resultViews.find((value) => value === mode);
        if (selected) saveLayout({ view: selected });
      }}
    />
  );
  const sortLabel = t("Other.sorting.sortBy");
  const extraSorts: [string, string][] = [];
  if (usesComparison(view)) {
    extraSorts.push(
      ["title", t("SuperSearch.movieTitle")],
      ["duration", t("SuperSearch.runtime")],
    );
    const selected = active.find(
      (item) =>
        item.category &&
        !item.excluded &&
        `${item.category}:${item.key}` === params.get("sort_filter"),
    );
    if (sort === "percentage_match" && selected?.category)
      extraSorts.push([
        sort,
        supportsRange(selected.category) ? selected.name + " %" : selected.name,
      ]);
  }
  const sortSelect = (
    <Choice
      value={sort}
      label={sortLabel}
      select={(v) => update("sort_by", v)}
      options={[
        [SortBy.rating, t("SuperSearch.averageRating")],
        ["my_rating", t("Rating.ratingType.my")],
        [SortBy.ratings_count, t("Other.sorting.ratingsCount")],
        [SortBy.release_date, t("Other.sorting.releaseDate")],
        [SortBy.id, t("SuperSearch.byId")],
        ...extraSorts,
        [SortBy.random, t("Other.sorting.random")],
      ]}
    />
  );
  const size = resolvePageSize(Number(params.get("size")));
  const pageSizes = compactPageOption ? [9, ...PAGE_SIZES] : PAGE_SIZES;
  const sizes = pageSizes.includes(size)
    ? pageSizes
    : [...pageSizes, size].sort((a, b) => a - b);
  const sizeSelect = (
    <Choice
      value={String(size)}
      label={t("SuperSearch.pageSize")}
      select={(value) => update("size", value)}
      options={sizes.map((count) => [
        String(count),
        t("SuperSearch.perPage", { count }),
      ])}
    />
  );
  if (compact)
    return (
      <div className={styles.toolbar}>
        {sortSelect}
        <Button
          variant="ghost"
          className={styles.control}
          aria-label={t(`Other.sorting.${order}`)}
          title={t("Other.sorting.sortOrder")}
          onClick={() =>
            update("sort_order", descending ? SortOrder.asc : SortOrder.desc)
          }
        >
          {descending ? <ArrowDown /> : <ArrowUp />}
          <span>{t(descending ? "SuperSearch.desc" : "SuperSearch.asc")}</span>
        </Button>
        {sizeSelect}
        {viewSelect}
      </div>
    );

  return (
    <div className={styles.preferences}>
      <section>
        <h3>{sortLabel}</h3>
        {sortSelect}
      </section>
      <section>
        <h3>{t("SuperSearch.order")}</h3>
        <div className={styles.segments}>
          {[SortOrder.desc, SortOrder.asc].map((value) => (
            <Button
              variant="ghost"
              className={styles.control}
              key={value}
              aria-pressed={order === value}
              onClick={() => update("sort_order", value)}
            >
              {t(`Other.sorting.${value}`)}
            </Button>
          ))}
        </div>
      </section>
      <section>
        <h3>{t("SuperSearch.pageSize")}</h3>
        {sizeSelect}
      </section>
      <section>
        <h3>{t("SuperSearch.view")}</h3>
        {viewSelect}
      </section>
    </div>
  );
}
