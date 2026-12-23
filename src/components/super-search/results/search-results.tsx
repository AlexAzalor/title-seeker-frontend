"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Film,
  Radar,
  Star,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { posterStyle } from "@/components/movie/poster-colors/poster-colors";
import posterStyles from "@/components/movie/poster-colors/poster-colors.module.css";
import { SearchRadar } from "../console/instruments";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { POSTER_URL } from "@/lib/constants";
import { getVisiblePages } from "@/lib/utils";
import type { PageMoviePreviewOut, MoviePreviewOut } from "@/orval_api/model";
import type { SearchParams } from "@/types/general";
import { useSearch } from "../console/search-context";
import { PAGE_SIZES } from "../console/query";
import { Preferences } from "../controls/preferences";
import { searchMovies } from "./search-movies";
import styles from "../console/search.module.css";

function MovieCard({ movie }: { movie: MoviePreviewOut }) {
  const t = useTranslations();
  const [failed, setFailed] = useState(false);
  return (
    <Link
      className={styles.movie}
      href={`/movies/${movie.key}#movie`}
      prefetch={false}
    >
      <span
        className={`${styles.poster} ${posterStyles.palette} ${posterStyles.frame}`}
        style={posterStyle(movie.poster_colors)}
      >
        {movie.poster && POSTER_URL && !failed ? (
          <Image
            onError={() => setFailed(true)}
            src={`${POSTER_URL}/posters/${movie.poster}`}
            alt=""
            width={130}
            height={180}
            blurDataURL="/static/blur-image.webp"
            placeholder="blur"
          />
        ) : (
          <span
            className={styles.noPoster}
            role="img"
            aria-label={t("MovieTournament.posterUnavailable")}
          >
            <Film />
          </span>
        )}
      </span>
      <div>
        <strong title={movie.title}>{movie.title}</strong>
        <span>
          {movie.release_date ? (
            <time dateTime={movie.release_date}>
              {movie.release_date.slice(0, 4)}
            </time>
          ) : (
            t("Other.releaseDateUnknown")
          )}
          {movie.duration && <span>{movie.duration}</span>}
        </span>
        <b title={t("Rating.ratingType.my")}>
          <Star fill={movie.rating ? "currentColor" : "none"} />
          <span className="sr-only">{t("Rating.ratingType.my")} </span>
          {movie.rating || "—"}
        </b>
      </div>
    </Link>
  );
}

/**
 * Numbered navigation replaces the result set via the route. Show more
 * appends one server page and skips duplicate movies from random sorting.
 * The route keys this component by the complete query to discard stale loads.
 * @example <SearchResults initial={data} params={{genre: "action(10,100)"}} />
 */
export function SearchResults({
  initial,
  params,
}: {
  initial: PageMoviePreviewOut;
  params: Awaited<SearchParams>;
}) {
  const { view, change, pending } = useSearch();
  const t = useTranslations();
  const [movies, setMovies] = useState(initial.items);
  const [page, setPage] = useState(initial.page ?? 1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const size = initial.size ?? (Number(params.size) || PAGE_SIZES[0]);
  const total = initial.total ?? movies.length;
  const pages = initial.pages ?? Math.ceil(total / size);

  async function append() {
    setLoading(true);
    setFailed(false);
    try {
      const data = await searchMovies({ ...params, page: String(page + 1) });
      const seen = new Set(movies.map((movie) => movie.key));
      setMovies([
        ...movies,
        ...data.items.filter((movie) => !seen.has(movie.key)),
      ]);
      setPage(page + 1);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  function navigate(value: number) {
    if (value === (initial.page ?? 1)) {
      setMovies(initial.items);
      setPage(value);
      setFailed(false);
    } else change((next) => next.set("page", String(value)));
  }

  return (
    <>
      <header className={styles.resultsHeader}>
        <h2 className={styles.heading}>
          <Film />
          {t("SuperSearch.movies")}
          <span className={styles.count}>{total}</span>
        </h2>
        <Preferences compact />
      </header>
      <div className={styles.resultsScroll} data-scroll>
        {movies.length ? (
          <div className={styles.movies} data-view={view}>
            {movies.map((movie) => (
              <MovieCard movie={movie} key={movie.key} />
            ))}
          </div>
        ) : (
          <div className={styles.empty} role="status">
            <Radar aria-hidden="true" />
            <h3>{t("SuperSearch.notFound")}</h3>
            <p>{t("SuperSearch.broaden")}</p>
          </div>
        )}
        {failed && <p role="alert">{t("Search.error")}</p>}
        {page < pages && (
          <Button
            variant="ghost"
            className={`${styles.control} ${styles.more}`}
            onClick={append}
            disabled={loading || pending}
          >
            {t("SuperSearch.showMore", {
              count: Math.min(size, total - page * size),
            })}
            {loading ? <SearchRadar /> : <ChevronDown />}
          </Button>
        )}
        {pages > 1 && (
          <Pagination
            className={styles.pages}
            aria-label={t("SuperSearch.pages")}
          >
            <Button
              variant="ghost"
              disabled={page <= 1 || loading}
              aria-label={t("Other.paginationPrev")}
              onClick={() => navigate(page - 1)}
            >
              <ChevronLeft />
              <span>{t("Other.paginationPrev")}</span>
            </Button>
            {getVisiblePages(page, pages).map((value, i) =>
              typeof value === "number" ? (
                <Button
                  variant="ghost"
                  key={value}
                  aria-current={page === value ? "page" : undefined}
                  disabled={loading}
                  onClick={() => navigate(value)}
                >
                  {value}
                </Button>
              ) : (
                <span key={`gap${i}`}>…</span>
              ),
            )}
            <Button
              variant="ghost"
              disabled={page >= pages || loading}
              aria-label={t("Other.paginationNext")}
              onClick={() => navigate(page + 1)}
            >
              <span>{t("Other.paginationNext")}</span>
              <ChevronRight />
            </Button>
          </Pagination>
        )}
      </div>
    </>
  );
}
