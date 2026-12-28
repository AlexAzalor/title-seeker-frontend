import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Settings,
  Star,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { parseMovieDuration } from "@/lib/movie-duration";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { useSearch } from "../../console/search-context";
import { ColumnNavigation } from "./column-navigation";
import { MovieTitle } from "./movie-title";
import { useComparison } from "./use-comparison";
import styles from "./comparison-table.module.css";

export function ComparisonTable({ movies }: { movies: SuperSearchMovieOut[] }) {
  const t = useTranslations();
  const { viewport, matches, sort, desc, sortColumn, pending } =
    useComparison(movies);
  const { hiddenColumns: hidden, setHiddenColumns: setHidden } = useSearch();
  const labels: Record<string, string> = {
    title: t("SuperSearch.movieTitle"),
    rating: t("SuperSearch.averageRating"),
    my_rating: t("Rating.ratingType.my"),
    release_date: t("SuperSearch.year"),
    duration: t("SuperSearch.runtime"),
  };
  for (const [id, item] of matches) labels[id] = item.name;
  const columns = Object.keys(labels);
  const visible = columns.filter((key) => !hidden.includes(key));
  return (
    <div
      ref={viewport}
      className={styles.scroll}
      role="region"
      tabIndex={0}
      aria-label={t("SuperSearch.comparison")}
    >
      <table
        className={styles.table}
        aria-label={t("SuperSearch.comparison")}
        style={{
          minWidth: `calc(var(--title-width) + var(--settings-width) + ${visible.length - 1} * var(--column-width))`,
        }}
      >
        <thead>
          <tr>
            {visible.map((key) => {
              const active = sort === key;
              const Icon = active ? (desc ? ArrowDown : ArrowUp) : ArrowUpDown;
              const label = t("SuperSearch.sortColumn", {
                column: labels[key],
              });
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={
                    active ? (desc ? "descending" : "ascending") : undefined
                  }
                >
                  <div className={styles.heading}>
                    <Button
                      variant="ghost"
                      title={label}
                      aria-label={label}
                      className={matches.has(key) ? styles.match : undefined}
                      disabled={pending}
                      onClick={() => sortColumn(key)}
                    >
                      <span className="truncate">{labels[key]}</span>
                      <Icon />
                    </Button>
                    {key === "title" && (
                      <ColumnNavigation viewport={viewport} />
                    )}
                  </div>
                </th>
              );
            })}
            <th className={styles.settings}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t("SuperSearch.columns")}
                  >
                    <Settings />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {columns.slice(1).map((key) => (
                    <DropdownMenuCheckboxItem
                      key={key}
                      checked={!hidden.includes(key)}
                      onSelect={(event) => event.preventDefault()}
                      onCheckedChange={(checked) => {
                        setHidden(
                          checked
                            ? hidden.filter((item) => item !== key)
                            : [...hidden, key],
                        );
                      }}
                    >
                      {labels[key]}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </th>
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => {
            const minutes = parseMovieDuration(
              (movie.duration || "")
                .replace("г", "h")
                .replace("хв", "m")
                .replace(/^(\d+)\s*m$/, "$1"),
            );
            const cells: Record<string, React.ReactNode> = {
              title: <MovieTitle movie={movie} />,
              rating: (
                <span className={styles.rating}>
                  <Star fill={movie.average_rating ? "currentColor" : "none"} />
                  {movie.average_rating || "—"}
                </span>
              ),
              my_rating: movie.my_rating ?? "—",
              release_date: movie.release_date?.slice(0, 4) ?? "—",
              duration:
                minutes === undefined
                  ? movie.duration || "—"
                  : t("SuperSearch.minutes", { value: minutes }),
            };
            return (
              <tr key={movie.key}>
                {visible.map((key) => {
                  const score = movie.percentage_match?.[key];
                  return (
                    <td key={key}>
                      {cells[key] ??
                        (matches.get(key)?.scored ? (
                          <span className={styles.match}>{score ?? 0}%</span>
                        ) : score === 100 ? (
                          <Check
                            role="img"
                            aria-label={t("SuperSearch.filterMatch", {
                              filter: labels[key],
                            })}
                            className="text-ts-success mx-auto size-5"
                            strokeWidth={3}
                          />
                        ) : (
                          "—"
                        ))}
                    </td>
                  );
                })}
                <td>
                  {/* The sticky title cell clips its hit area to the pinned column. */}
                  <Link
                    className={styles.rowLink}
                    href={`/movies/${movie.key}#movie`}
                    prefetch={false}
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
