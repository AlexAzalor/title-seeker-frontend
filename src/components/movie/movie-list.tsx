import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Star } from "lucide-react";
import { useTranslations } from "next-intl";

import { Separator } from "@/components/ui/separator";
import { POSTER_URL } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";
import type { Language, MoviePreviewOut } from "@/orval_api/model";
import palettes from "./movie-card/palettes.json";
import styles from "./movie-card/movie-card.module.css";

const posterPalettes = new Map(Object.entries(palettes));

type PosterStyle = CSSProperties &
  Record<`--poster-${"primary" | "secondary" | "accent"}`, string>;

type Props = {
  movies: MoviePreviewOut[];
  lang: Language;
  className?: string;
};

export const MovieList = ({ movies, lang, className = "" }: Props) => {
  const t = useTranslations();

  return movies.map((movie, index) => {
    const palette = posterPalettes.get(movie.key);
    const colors: PosterStyle | undefined = palette && {
      "--poster-primary": palette.primary,
      "--poster-secondary": palette.secondary,
      "--poster-accent": palette.accent,
    };

    return (
      <Link
        key={movie.key}
        aria-label={`movie-link-${index}`}
        aria-describedby={`movie-details-${movie.key}`}
        className={cn(styles.card, "w-86 max-w-full min-w-0", className)}
        style={colors}
        prefetch={false}
        href={`/movies/${movie.key}#movie`}
      >
        <div className={styles.surface}>
          <div className={styles.poster}>
            <Image
              src={`${POSTER_URL}/posters/${movie.poster}`}
              alt=""
              width={90}
              height={126}
              blurDataURL="/static/blur-image.webp"
              placeholder="blur"
            />
            {!!movie.rating && (
              <span className={styles.rating}>
                <Star aria-hidden="true" fill="currentColor" />
                <span className="sr-only">{t("Rating.ratingType.my")} </span>
                {movie.rating}
              </span>
            )}
          </div>

          <div className={styles.details} id={`movie-details-${movie.key}`}>
            <p title={movie.title} className="line-clamp-2">
              {movie.title}
            </p>
            <div className={styles.row}>
              <CalendarDays aria-hidden="true" />
              {movie.release_date ? (
                <time dateTime={movie.release_date}>
                  {formatDate(movie.release_date, lang)}
                </time>
              ) : (
                t("Other.releaseDateUnknown")
              )}
            </div>
            <Separator className={cn("ts-line-lit", styles.divider)} />
            <div className={styles.row}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="9.5" />
                <circle cx="11" cy="6" r="2" />
                <circle cx="11" cy="16" r="2" />
                <circle cx="6" cy="11" r="2" />
                <circle cx="16" cy="11" r="2" />
                <path d="M11 20.5c6 0 6 3.5 12 1" />
              </svg>
              <span className="shrink-0">{movie.duration}</span>
              {movie.main_genre && (
                <span className={styles.genre} title={movie.main_genre}>
                  {movie.main_genre}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  });
};
