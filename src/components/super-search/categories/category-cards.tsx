import { useRef, useState, type PointerEvent } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, GripVertical, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FilterEnum } from "@/orval_api/model";
import { useSearch } from "../console/search-context";
import { icons, useCategoryName } from "./category-icons";
import styles from "../console/search.module.css";

export function SearchTrigger() {
  const { setPicker } = useSearch();
  const t = useTranslations("SuperSearch");
  return (
    <Button
      variant="ghost"
      className={styles.search}
      onClick={() => setPicker("all")}
    >
      <Search />
      <span>{t("searchValues")}</span>
      <kbd>/</kbd>
    </Button>
  );
}

/**
 * A captured pointer keeps working on touchscreens and outside the grip.
 * Hit test against the current card positions and commit only on drop.
 * @example <CategoryCards compact />
 */
export function CategoryCards({
  compact = false,
  rail = false,
}: {
  compact?: boolean;
  rail?: boolean;
}) {
  const { catalog, active, order, saveLayout, setPicker } = useSearch();
  const name = useCategoryName();
  const t = useTranslations("SuperSearch");
  const [dragging, setDragging] = useState<FilterEnum | null>(null);
  const [target, setTarget] = useState<FilterEnum | null>(null);
  const grid = useRef<HTMLDivElement>(null);

  function move(key: FilterEnum, index: number) {
    if (index < 0 || index >= order.length || index === order.indexOf(key))
      return;
    const next = order.filter((item) => item !== key);
    next.splice(index, 0, key);
    saveLayout({ order: next });
  }

  function hit(event: PointerEvent) {
    const el = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-card]");
    return el && grid.current?.contains(el)
      ? (el.dataset.card as FilterEnum)
      : null;
  }

  return (
    <div
      ref={grid}
      className={
        rail ? styles.railCategories : compact ? styles.compact : styles.cards
      }
    >
      {order.map((category, index) => {
        const Icon = icons[category];
        const title = name(category);
        const count = active.filter(
          (item) => item.category === category,
        ).length;
        if (rail)
          return (
            <Button
              key={category}
              variant="ghost"
              className={styles.icon}
              data-category={category}
              aria-label={title}
              title={title}
              onClick={() => setPicker(category)}
            >
              <Icon />
              {!!count && <sup>{count}</sup>}
            </Button>
          );
        return (
          <div
            className={styles.card}
            key={category}
            data-card={category}
            data-category={category}
            data-dragging={dragging === category}
            data-target={target === category}
          >
            <Button
              variant="ghost"
              className={styles.grip}
              title={t("reorder", { name: title })}
              aria-label={t("reorder", { name: title })}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setDragging(category);
              }}
              onPointerMove={(event) => {
                if (!dragging) return;
                setTarget(hit(event));
                const scroller =
                  grid.current?.closest<HTMLElement>("[data-scroll]");
                if (scroller) {
                  const bounds = scroller.getBoundingClientRect();
                  if (event.clientY < bounds.top + 40)
                    scroller.scrollBy(0, -12);
                  if (event.clientY > bounds.bottom - 40)
                    scroller.scrollBy(0, 12);
                }
              }}
              onPointerUp={(event) => {
                const drop = hit(event);
                if (dragging && drop) move(dragging, order.indexOf(drop));
              }}
              onLostPointerCapture={() => {
                setDragging(null);
                setTarget(null);
              }}
              onKeyDown={(event) => {
                const columns = grid.current
                  ? getComputedStyle(grid.current).gridTemplateColumns.split(
                      " ",
                    ).length
                  : 1;
                const delta: Record<string, number> = {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowUp: -columns,
                  ArrowDown: columns,
                };
                if (event.key in delta) {
                  event.preventDefault();
                  move(category, index + delta[event.key]);
                }
              }}
            >
              <GripVertical />
            </Button>
            <Button
              variant="ghost"
              className={styles.openCategory}
              onClick={() => setPicker(category)}
              aria-label={title}
            >
              <Icon />
              <span className={styles.cardText}>
                <strong>{title}</strong>
                {!compact && (
                  <span className={styles.examples}>
                    {catalog[category].slice(0, 3).map((item) => (
                      <span key={item.key} title={item.name}>
                        {item.name}
                      </span>
                    ))}
                  </span>
                )}
              </span>
              {!!count && <b>{count}</b>}
              <ChevronRight />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
