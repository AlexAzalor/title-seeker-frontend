import { useState } from "react";
import { useTranslations } from "next-intl";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { extractValues } from "@/lib/utils";
import { RATING_MAX, type CriteriaEnum } from "@/components/movie/rating/utils";
import { CRITERIA, supportsRange } from "../console/query";
import { useSearch } from "../console/search-context";
import { Choice } from "./preferences";
import styles from "../console/search.module.css";

export function Refine() {
  const { active, params, change } = useSearch();
  const t = useTranslations();
  const ranges = active.filter(
    (item) => item.category && supportsRange(item.category) && !item.excluded,
  );
  const [values, setValues] = useState(() =>
    ranges.map((item) => extractValues(item.value)),
  );
  const current = CRITERIA.find((k) => params.has(k));
  const [criterion, setCriterion] = useState(current);
  const [score, setScore] = useState(current ? Number(params.get(current)) : 0);
  const hasRating = params.has("rating") || !!current;

  if (!ranges.length && !hasRating)
    return <p className={styles.hint}>{t("SuperSearch.refineHint")}</p>;

  function apply() {
    change((next) => {
      ranges.forEach((item, i) => {
        next.delete(item.param, item.value);
        next.append(item.param, `${item.key}(${values[i].join()})`);
      });
      if (hasRating) {
        CRITERIA.forEach((k) => next.delete(k));
        if (criterion) next.set(criterion, String(score));
      }
    });
  }

  return (
    <form
      className={styles.refine}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <div className={styles.refineFields} data-scroll>
        {ranges.map((item, index) => (
          <section key={item.param + item.value} data-category={item.category}>
            <strong className={styles.chip}>{item.name}</strong>
            <output>{values[index].join(" – ")}%</output>
            <Slider
              range
              aria-label={item.name}
              className={styles.slider}
              value={values[index]}
              min={10}
              max={100}
              step={10}
              minStepsBetweenThumbs={1}
              onValueChange={(v) =>
                setValues((prev) =>
                  prev.map((range, i) => (i === index ? v : range)),
                )
              }
            />
          </section>
        ))}
        {hasRating && (
          <section>
            <h3>{t("Rating.ratingType.name")}</h3>
            <Choice
              label={t("Rating.ratingType.name")}
              value={criterion ?? "none"}
              select={(value) => {
                setCriterion(
                  value === "none" ? undefined : (value as CriteriaEnum),
                );
                setScore(0);
              }}
              options={[
                ["none", t("SuperSearch.any")],
                ...CRITERIA.map<[string, string]>((key) => [
                  key,
                  t(`Rating.${key}.name`),
                ]),
              ]}
            />
            {criterion && (
              <>
                <output>{score}</output>
                <Slider
                  className={styles.slider}
                  aria-label={t(`Rating.${criterion}.name`)}
                  step={0.5}
                  min={0}
                  max={RATING_MAX[criterion]}
                  value={[score]}
                  onValueChange={(v) => setScore(v[0])}
                />
              </>
            )}
          </section>
        )}
      </div>
      <Button type="submit" variant="ghost" className={styles.control} data-lit>
        {t("SuperSearch.applyFilters")}
      </Button>
    </form>
  );
}
