import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { MAX_LIMIT, MIN_LIMIT } from "@/lib/constants";
import { CRITERIA } from "../console/query";
import { useSearch } from "../console/search-context";
import styles from "../console/search.module.css";

const runtimes = [
  [MIN_LIMIT, 90],
  [90, 120],
  [120, 150],
  [150, MAX_LIMIT],
];

function QuickRange({ duration = false }: { duration?: boolean }) {
  const { params, change, results } = useSearch();
  const t = useTranslations();
  const key = duration ? "duration" : "rating";
  const min = duration ? MIN_LIMIT : 0;
  const max = duration ? MAX_LIMIT : 10;
  const label = duration ? t("SuperSearch.runtime") : t("Other.sorting.rating");
  const current = params.get(key);
  const [range, setRange] = useState(
    () => current?.split(",").map(Number) ?? [min, max],
  );

  useEffect(() => {
    setRange(current?.split(",").map(Number) ?? [min, max]);
  }, [current, min, max]);

  function commit(values: number[]) {
    change((next) => {
      if (values[0] === min && values[1] === max) {
        next.delete(key);
        if (!duration) CRITERIA.forEach((k) => next.delete(k));
      } else next.set(key, values.join());
    });
  }

  return (
    <section>
      <h3>
        {label}
        {(!duration || results) && <output>{range.join(" – ")}</output>}
      </h3>
      {duration && (
        <>
          <div className={styles.presets}>
            {runtimes.map((values, index) => {
              const text = ["≤90", "90–120", "120–150", "150+"][index];
              return (
                <Button
                  variant="ghost"
                  className={styles.control}
                  key={text}
                  aria-pressed={current === values.join()}
                  onClick={() =>
                    commit(current === values.join() ? [min, max] : values)
                  }
                >
                  {t("SuperSearch.minutes", { value: text })}
                </Button>
              );
            })}
          </div>
          <div className={styles.endpoints}>
            {range.map((value, i) => (
              <span key={i}>{t("SuperSearch.minutes", { value })}</span>
            ))}
          </div>
        </>
      )}
      <Slider
        className={styles.slider}
        range
        aria-label={label}
        min={min}
        max={max}
        step={duration ? 1 : 0.5}
        value={range}
        minStepsBetweenThumbs={1}
        onValueChange={setRange}
        onValueCommit={commit}
      />
    </section>
  );
}

export function QuickFilters() {
  const { params, results, change, inGalaxy } = useSearch();
  const t = useTranslations("SuperSearch");
  return (
    <div className={styles.quick} data-compact={results || inGalaxy}>
      <QuickRange />
      <QuickRange duration />
      {!inGalaxy && (
        <section>
          {!results && <h3>{t("matching")}</h3>}
          {(["exact_match", "inner_exact_match"] as const).map((key) => (
            <Label
              key={key}
              title={t(
                key === "exact_match" ? "exactMatchTooltip" : "innerEMTooltip",
              )}
            >
              {t(key === "exact_match" ? "exactMatch" : "innerExactMatch")}
              <Switch
                checked={params.get(key) === "true"}
                onCheckedChange={(checked) =>
                  change((next) =>
                    checked ? next.set(key, "true") : next.delete(key),
                  )
                }
              />
            </Label>
          ))}
        </section>
      )}
    </div>
  );
}
