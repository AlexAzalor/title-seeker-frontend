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
import { DEFAULT_ORDER, DEFAULT_SORT, PAGE_SIZES } from "../console/query";
import { useSearch } from "../console/search-context";
import styles from "../console/search.module.css";

export function Choice({
  label,
  value,
  options,
  select,
}: {
  label: string;
  value: string;
  options: [string, string][];
  select: (value: string) => void;
}) {
  return (
    <Select value={value} onValueChange={select}>
      <SelectTrigger className={styles.control} aria-label={label}>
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
  const { params, change, view, saveLayout } = useSearch();
  const t = useTranslations();
  const sort = params.get("sort_by") ?? DEFAULT_SORT;
  const order = params.get("sort_order") ?? DEFAULT_ORDER;
  const size = Number(params.get("size"));
  const pageSize = PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0];
  const update = (key: string, value: string) =>
    change((p) => p.set(key, value));
  const descending = order === SortOrder.desc;
  const viewButtons = (
    <ViewSwitcher
      view={view}
      compact={compact}
      onChange={(mode) => saveLayout({ view: mode })}
    />
  );
  const sortLabel = t("Other.sorting.sortBy");
  const sortSelect = (
    <Choice
      value={sort}
      label={sortLabel}
      select={(v) => update("sort_by", v)}
      options={[
        [SortBy.rating, t("Other.sorting.rating")],
        [SortBy.ratings_count, t("Other.sorting.ratingsCount")],
        [SortBy.release_date, t("Other.sorting.releaseDate")],
        [SortBy.id, t("SuperSearch.byId")],
        [SortBy.random, t("Other.sorting.random")],
      ]}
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
        <Choice
          value={String(pageSize)}
          label={t("SuperSearch.pageSize")}
          select={(v) => update("size", v)}
          options={PAGE_SIZES.map((count) => [
            String(count),
            t("SuperSearch.perPage", { count }),
          ])}
        />
        {viewButtons}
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
        <div className={styles.segments}>
          {PAGE_SIZES.map((value) => (
            <Button
              variant="ghost"
              key={value}
              className={styles.control}
              aria-pressed={pageSize === value}
              onClick={() => update("size", String(value))}
            >
              {value}
            </Button>
          ))}
        </div>
      </section>
      <section>
        <h3>{t("SuperSearch.view")}</h3>
        {viewButtons}
      </section>
    </div>
  );
}
