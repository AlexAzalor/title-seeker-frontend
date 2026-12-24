import { useEffect, useState, type RefObject } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/**
 * Step through the equal-width data columns from the pinned header.
 * Watch both the viewport and table so hiding columns also updates the controls.
 * @example <ColumnNavigation viewport={scrollRef} />
 */
export function ColumnNavigation({
  viewport,
}: {
  viewport: RefObject<HTMLDivElement | null>;
}) {
  const t = useTranslations("SuperSearch");
  const [left, setLeft] = useState(false);
  const [right, setRight] = useState(false);
  useEffect(() => {
    const area = viewport.current;
    const table = area?.querySelector("table");
    if (!area || !table) return;
    const measure = () => {
      setLeft(area.scrollLeft > 1);
      setRight(area.scrollLeft + area.clientWidth < area.scrollWidth - 1);
    };
    measure();
    area.addEventListener("scroll", measure);
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(measure);
    observer?.observe(area);
    observer?.observe(table);
    return () => {
      area.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [viewport]);

  if (!left && !right) return null;
  return (
    <span className="flex shrink-0">
      {([-1, 1] as const).map((direction) => {
        const Icon = direction < 0 ? ChevronLeft : ChevronRight;
        const label = t(direction < 0 ? "previousColumn" : "nextColumn");
        return (
          <Button
            key={direction}
            size="icon"
            variant="ghost"
            title={label}
            aria-label={label}
            disabled={direction < 0 ? !left : !right}
            onClick={() => {
              const area = viewport.current;
              const column = area?.querySelector("th:nth-child(2)");
              if (area && column)
                area.scrollBy({
                  left: direction * column.getBoundingClientRect().width,
                });
            }}
          >
            <Icon />
          </Button>
        );
      })}
    </span>
  );
}
