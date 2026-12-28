import dynamic from "next/dynamic";
import Link from "next/link";
import { Star } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { MovieDescription } from "@/components/my-custom-ui/expandable-text";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Language, SuperSearchMovieOut } from "@/orval_api/model";
import controls from "../../console/search.module.css";
import { ResultPoster } from "../poster/result-poster";
import wall from "../poster-wall/poster-wall.module.css";
import { useFocusDetails } from "./use-focus-details";
import styles from "./focus-view.module.css";

const ProfileChart = dynamic(() =>
  import(
    "@/components/movie/movie-page/visual-profile.tsx/visual-profile-chart"
  ).then((module) => module.VisualProfileChartMemo),
);

export function FocusMovie({ movie }: { movie: SuperSearchMovieOut }) {
  const t = useTranslations();
  const locale = useLocale();
  const { details, retry } = useFocusDetails(movie.key);
  console.log("🚀 ~ FocusMovie ~ details:", details);
  const href = `/movies/${movie.key}#movie`;
  const criteria = details?.criteria ?? [];
  const genres = details?.genres ?? [];

  return (
    <article
      key={movie.key}
      className={styles.movie}
      data-scroll
      data-no-profile={(details !== undefined && !criteria.length) || undefined}
      aria-label={movie.title}
    >
      <Link
        href={href}
        prefetch={false}
        aria-label={t("MovieTournament.posterAlt", { title: movie.title })}
        className={`${wall.card} ${styles.hero}`}
      >
        <ResultPoster movie={movie} variant="focus" />
      </Link>
      <header className={styles.header}>
        <h3>
          <Link href={href} prefetch={false}>
            {movie.title}
          </Link>
        </h3>
        <div className={styles.facts}>
          {movie.release_date && (
            <time dateTime={movie.release_date}>
              {movie.release_date.slice(0, 4)}
            </time>
          )}
          {movie.duration && <span>{movie.duration}</span>}
          <span title={t("SuperSearch.averageRating")}>
            <Star fill="currentColor" aria-hidden />
            <span className="sr-only">{t("SuperSearch.averageRating")} </span>
            {movie.average_rating
              ? movie.average_rating.toLocaleString(locale, {
                  maximumFractionDigits: 1,
                })
              : "—"}
          </span>
        </div>
        {!!genres.length && (
          <div className={styles.genres}>
            {genres.map((genre) => (
              <span key={genre}>{genre}</span>
            ))}
          </div>
        )}
      </header>
      <div className={styles.overview}>
        {details === undefined ? (
          <div role="status" className="grid gap-3">
            <span className="sr-only">
              {t("MovieTournament.loadingDetails")}
            </span>
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ) : details === null ? (
          <>
            <p role="status">{t("MovieTournament.detailsError")}</p>
            <Button
              variant="ghost"
              className={controls.control}
              onClick={retry}
            >
              {t("MovieTournament.retry")}
            </Button>
          </>
        ) : (
          <>
            <MovieDescription
              text={details.description || t("MovieTournament.noDescription")}
              maxLength={180}
            />
            <dl className={styles.credits}>
              {!!details.directors.length && (
                <>
                  <dt>{t("Filters.director")}</dt>
                  <dd>{details.directors.join(", ")}</dd>
                </>
              )}
              {!!details.actors.length && (
                <>
                  <dt>{t("SuperSearch.cast")}</dt>
                  <dd>{details.actors.join(", ")}</dd>
                </>
              )}
            </dl>
          </>
        )}
      </div>
      {!!criteria.length && (
        <figure className={styles.profile}>
          {details?.categoryName && (
            <figcaption className={controls.control}>
              {details.categoryName}
            </figcaption>
          )}
          <ProfileChart
            lang={locale as Language}
            criteria={criteria}
            compact
            profileStyle
          />
          <span className="sr-only">
            {criteria
              .map(({ name, rating }) => `${name} ${rating}/5`)
              .join(", ")}
          </span>
        </figure>
      )}
    </article>
  );
}
