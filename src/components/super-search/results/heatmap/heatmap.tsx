import { ArrowDown, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { ColumnNavigation } from "../comparison-table/column-navigation";
import { MovieTitle } from "../comparison-table/movie-title";
import { useComparison } from "../comparison-table/use-comparison";
import table from "../comparison-table/comparison-table.module.css";
import styles from "./heatmap.module.css";

const scores = [1, 2, 3, 4, 5];
const step = 100 / scores.length;

/**
 * Count full 20% steps, reserving 5 for a complete match. Positive values
 * below the first step get 1. Zero and absent matches stay uncolored.
 * @example <HeatCell percentage={80} />
 */
function HeatCell({ percentage }: { percentage?: number | null }) {
  const score =
    percentage != null && percentage > 0
      ? Math.min(scores.length, Math.max(1, Math.floor(percentage / step)))
      : undefined;
  return (
    <td title={percentage != null ? `${percentage}%` : undefined}>
      <span className={styles.tile} data-score={score}>
        {score ?? "—"}
      </span>
    </td>
  );
}

export function Heatmap({ movies }: { movies: SuperSearchMovieOut[] }) {
  const t = useTranslations("SuperSearch");
  const { viewport, matches, sort, desc, sortColumn, pending } =
    useComparison(movies);
  const columns = Array.from(matches);
  const Direction = desc ? ArrowDown : ArrowUp;
  return (
    <>
      {!columns.length && <p className={styles.hint}>{t("heatmapHint")}</p>}
      <div
        ref={viewport}
        className={table.scroll}
        role="region"
        tabIndex={0}
        aria-label={t("heatmap")}
      >
        <table
          aria-label={t("heatmap")}
          className={`${table.table} ${styles.heatmap}`}
          style={{
            minWidth: `calc(var(--title-width) + ${columns.length} * var(--column-width))`,
          }}
        >
          <thead>
            <tr>
              <th scope="col">
                <span className={columns.length ? "sr-only" : undefined}>
                  {t("movieTitle")}
                </span>
                <div className={table.heading}>
                  <ColumnNavigation viewport={viewport} />
                </div>
              </th>
              {columns.map(([id, { name }]) => {
                const active = sort === id;
                const label = t("sortColumn", { column: name });
                return (
                  <th
                    key={id}
                    scope="col"
                    aria-sort={
                      active ? (desc ? "descending" : "ascending") : undefined
                    }
                  >
                    <Button
                      variant="ghost"
                      title={label}
                      aria-label={label}
                      disabled={pending}
                      onClick={() => sortColumn(id)}
                    >
                      <span className="truncate">{name}</span>
                      {active && <Direction />}
                    </Button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {movies.map((movie) => (
              <tr key={movie.key}>
                <td role="rowheader">
                  <MovieTitle movie={movie} />
                </td>
                {columns.map(([id]) => (
                  <HeatCell
                    key={id}
                    percentage={movie.percentage_match?.[id]}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!!columns.length && (
        <div className={styles.legend}>
          {t("heatmapLow")}
          {scores.map((score) => (
            <span
              key={score}
              className={styles.tile}
              data-score={score}
              title={`${score * step}%`}
            >
              {score}
            </span>
          ))}
          {t("heatmapHigh")}
        </div>
      )}
    </>
  );
}
