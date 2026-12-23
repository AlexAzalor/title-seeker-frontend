"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Film, Radar, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { posterStyle } from "@/components/movie/poster-colors/poster-colors";
import posterStyles from "@/components/movie/poster-colors/poster-colors.module.css";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { POSTER_URL } from "@/lib/constants";
import { getVisiblePages } from "@/lib/utils";
import type { PageMoviePreviewOut, MoviePreviewOut } from "@/orval_api/model";
import { useSearch } from "../console/search-context";
import { DEFAULT_PAGE_SIZE } from "../console/query";
import { Preferences } from "../controls/preferences";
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

export function SearchResults({ data }: { data: PageMoviePreviewOut }) {
  const { view, change, pending } = useSearch();
  const t = useTranslations();
  const movies = data.items;
  const page = data.page ?? 1;
  const size = data.size ?? DEFAULT_PAGE_SIZE;
  const total = data.total ?? movies.length;
  const pages = data.pages ?? Math.ceil(total / size);
  function navigate(value: number) {
    if (value !== page) change((next) => next.set("page", String(value)));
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
        {pages > 1 && (
          <Pagination
            className={styles.pages}
            aria-label={t("SuperSearch.pages")}
          >
            <Button
              variant="ghost"
              disabled={page <= 1 || pending}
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
                  disabled={pending}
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
              disabled={page >= pages || pending}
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
