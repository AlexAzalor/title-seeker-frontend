import { useLayoutEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Ban, Funnel, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { extractValues } from "@/lib/utils";
import {
  clearFilters,
  CRITERIA,
  supportsRange,
  toggleValue,
  type Selection,
} from "../console/query";
import { useSearch } from "../console/search-context";
import { Frame } from "../console/instruments";
import styles from "../console/search.module.css";

function FilterChip({ item }: { item: Selection }) {
  const t = useTranslations();
  const { change, catalog } = useSearch();
  const { category, param, value, excluded } = item;
  const quickLabels: Record<string, string> = {
    rating: t("Other.sorting.rating"),
    duration: t("SuperSearch.runtime"),
    exact_match: t("SuperSearch.exactMatch"),
    inner_exact_match: t("SuperSearch.innerExactMatch"),
  };
  const label = category
    ? item.name
    : (quickLabels[param] ?? t(`Rating.${param}.name`));
  const detail = category
    ? supportsRange(category) && !excluded
      ? `${extractValues(value).join("–")}%`
      : ""
    : value === "true"
      ? ""
      : value.replace(",", "–");
  const title = [excluded && t("SuperSearch.exclude"), label, detail]
    .filter(Boolean)
    .join(" ");

  return (
    <Button
      variant="ghost"
      className={styles.chip}
      data-danger
      data-category={category}
      title={title}
      aria-label={t("SuperSearch.remove", { name: title })}
      onClick={() =>
        change((next) => {
          if (category)
            toggleValue(next, catalog, category, item.key, excluded);
          else {
            next.delete(param);
            if (param === "rating") CRITERIA.forEach((k) => next.delete(k));
          }
        })
      }
    >
      {excluded && <Ban />}
      <span>{label}</span>
      {detail}
      <X />
    </Button>
  );
}

/**
 * Measure intrinsic chip widths after layout, including localized text.
 * Only overflow reserves a button. Hidden chips remain measurable but
 * unfocusable, with their actions available in the floating popover.
 * @example <ActiveFilters />
 */
export function ActiveFilters() {
  const { active, change } = useSearch();
  const t = useTranslations("SuperSearch");
  const row = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(0);
  const hidden = active.length - visible;
  const overflowing = hidden > 0;
  useLayoutEffect(() => {
    const container = row.current!;
    const elements = Array.from(container.children) as HTMLElement[];
    function measure() {
      const ends = elements.map((el) => el.offsetLeft + el.offsetWidth);
      const space = container.clientWidth;
      const limit = space - (more.current?.offsetWidth ?? 0) - 8;
      setVisible(
        ends.every((end) => end <= space)
          ? ends.length
          : ends.filter((end) => end <= limit).length,
      );
    }
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    observer.observe(more.current!);
    elements.forEach((el) => observer.observe(el));
    measure();
    return () => observer.disconnect();
  }, [active, overflowing]);

  return (
    <section className={styles.bottom}>
      <Frame />
      <h2 className={styles.heading}>
        <Funnel />
        <span>{t("active")}</span>
        <b className={styles.count}>{active.length}</b>
      </h2>
      <div className={styles.chipTray}>
        <div ref={row} className={styles.chipRow}>
          {active.map((item, i) => (
            <div
              key={item.param + item.value}
              style={{ visibility: i < visible ? "visible" : "hidden" }}
            >
              <FilterChip item={item} />
            </div>
          ))}
        </div>
        <Popover key={overflowing ? "openable" : "empty"}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              className={styles.overflow}
              ref={more}
              style={{ visibility: overflowing ? "visible" : "hidden" }}
            >
              {t("overflow", { count: Math.max(hidden, 1) })}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            collisionPadding={12}
            aria-label={t("active")}
            className={`${styles.theme} ${styles.popover}`}
          >
            {active.slice(visible).map((item) => (
              <FilterChip key={item.param + item.value} item={item} />
            ))}
          </PopoverContent>
        </Popover>
      </div>
      <Button
        variant="ghost"
        className={styles.control}
        data-danger
        disabled={!active.length}
        onClick={() => change(clearFilters)}
      >
        {t("clearAll")}
      </Button>
    </section>
  );
}
