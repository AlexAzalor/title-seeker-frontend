import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  Film,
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
import { POSTER_URL } from "@/lib/constants";
import { parseMovieDuration } from "@/lib/movie-duration";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { useSearch } from "../../console/search-context";
import { DEFAULT_ORDER, supportsRange } from "../../console/query";
import styles from "./comparison-table.module.css";

function Thumbnail({ poster }: { poster: string }) {
  const [failed, setFailed] = useState(false);
  return poster && POSTER_URL && !failed ? (
    <Image
      src={`${POSTER_URL}/posters/${poster}`}
      width={128}
      height={76}
      alt=""
      onError={() => setFailed(true)}
    />
  ) : (
    <Film aria-hidden />
  );
}

/**
 * Only offer named columns included in the server response. Use the full
 * type:key identifier so equally named filters sort independently.
 * @example <ComparisonTable movies={data.items} />
 */
export function ComparisonTable({ movies }: { movies: SuperSearchMovieOut[] }) {
  const t = useTranslations();
  const {
    params,
    active: selections,
    change,
    pending,
    hiddenColumns: hidden,
    setHiddenColumns: setHidden,
  } = useSearch();
  const labels: Record<string, string> = {
    title: t("SuperSearch.movieTitle"),
    rating: t("SuperSearch.averageRating"),
    my_rating: t("Rating.ratingType.my"),
    release_date: t("SuperSearch.year"),
    duration: t("SuperSearch.runtime"),
  };
  const matches = new Set(
    movies.flatMap((movie) => Object.keys(movie.percentage_match ?? {})),
  );
  const scored = new Set<string>();
  for (const item of selections) {
    const id = `${item.category}:${item.key}`;
    if (item.category && !item.excluded && matches.has(id)) {
      labels[id] = item.name;
      if (supportsRange(item.category)) scored.add(id);
    }
  }
  const columns = Object.keys(labels);
  const visible = columns.filter((key) => !hidden.includes(key));
  const sort =
    params.get("sort_by") === "percentage_match"
      ? params.get("sort_filter")
      : params.get("sort_by");
  const desc = (params.get("sort_order") ?? DEFAULT_ORDER) === "desc";
  function sortColumn(key: string) {
    change((next) => {
      const percentage = matches.has(key);
      next.set("sort_by", percentage ? "percentage_match" : key);
      if (percentage) next.set("sort_filter", key);
      next.set(
        "sort_order",
        (
          sort === key
            ? !desc
            : percentage || key === "rating" || key === "my_rating"
        )
          ? "desc"
          : "asc",
      );
    });
  }
  return (
    <div className={styles.scroll}>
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
                </th>
              );
            })}
            <th>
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
              title: (
                <Link
                  title={movie.title}
                  href={`/movies/${movie.key}#movie`}
                  prefetch={false}
                >
                  <Thumbnail poster={movie.poster} />
                  <span className="truncate">{movie.title}</span>
                </Link>
              ),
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
                        (scored.has(key) ? (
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
                <td />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
