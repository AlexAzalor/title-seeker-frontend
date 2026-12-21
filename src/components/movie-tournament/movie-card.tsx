"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Info } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import cinema from "./cinema/cinema.module.css";
import styles from "./cinema/hall.module.css";
import { cn } from "@/lib/utils";
import type { Language, MovieDetailOut } from "@/orval_api/model";
import { TooltipWrapper } from "../my-custom-ui/tooltip-wrapper";
import { useMediaQuery } from "@/hooks/use-media-query";

export function Poster({
  movie,
  posterUrl,
  sizes,
  fallback,
}: {
  movie: MovieDetailOut;
  posterUrl: string;
  sizes: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  const t = useTranslations("MovieTournament");
  return (
    <div className={styles.poster}>
      {movie.poster && posterUrl && !failed ? (
        <Image
          src={`${posterUrl}/posters/${movie.poster}`}
          alt={t("posterAlt", { title: movie.title })}
          width={400}
          height={580}
          sizes={sizes}
          className="inset-0 h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className="flex h-full items-center justify-center p-2 text-center text-sm text-(--gold)"
          role={fallback ? "img" : undefined}
          aria-label={fallback ? t("posterUnavailable") : undefined}
        >
          {fallback ?? t("posterUnavailable")}
        </div>
      )}
    </div>
  );
}

function MovieInfo({
  movie,
  avatarURL,
}: {
  movie: MovieDetailOut;
  avatarURL: string;
}) {
  const t = useTranslations("MovieTournament");
  const showPopover = useMediaQuery("(max-width: 767px), (hover: none)");

  const trigger = (
    <Button
      variant="transparent"
      size="icon"
      className={styles.info}
      aria-label={t("movieInfo", { title: movie.title })}
    >
      <Info className="size-5" aria-hidden />
    </Button>
  );
  const details = (
    <div className="max-h-[64dvh] space-y-3 overflow-y-auto text-left text-sm break-words">
      <div>
        <p className="text-lg font-semibold">{movie.title}</p>
        <p className="text-ts-fg-muted">
          {movie.release_date.slice(0, 4)} · {movie.duration}
        </p>
      </div>
      <p className="text-base">{movie.description || t("noDescription")}</p>
      {(["genres", "specifications"] as const).map((field) => (
        <p key={field}>
          <strong className="text-ts-accent">{t(field)} </strong>
          {movie[field].join(", ") || t("none")}
        </p>
      ))}
      <div className="flex gap-2">
        {(["directors", "actors"] as const).map((field) => (
          <div className="flex flex-wrap gap-1" key={field}>
            {movie[field].map((person) => (
              <Image
                key={person.key}
                title={person.full_name}
                src={`${avatarURL}/${field}/${person.avatar_url}`}
                alt={person.full_name}
                className="size-12 rounded-full object-cover"
                height={50}
                width={50}
                blurDataURL="/static/blur-image.webp"
                placeholder="blur"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return showPopover ? (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        collisionPadding={12}
        className={cn(cinema.overlay, "w-[min(22rem,calc(100vw-24px))]")}
      >
        {details}
      </PopoverContent>
    </Popover>
  ) : (
    <TooltipWrapper
      asChild
      className={cn(cinema.overlay, "max-w-80 p-4")}
      content={details}
    >
      {trigger}
    </TooltipWrapper>
  );
}

export function MovieCard({
  movie,
  posterUrl,
  lang,
  onSelect,
  selected,
  locked,
  avatarURL,
}: {
  movie: MovieDetailOut;
  posterUrl: string;
  avatarURL: string;
  lang: Language;
  onSelect: () => void;
  selected: boolean;
  locked: boolean;
}) {
  const t = useTranslations("MovieTournament");
  const reduced = useReducedMotion();
  return (
    <motion.article
      lang={lang}
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{
        opacity: locked && !selected ? 0.45 : 1,
        y: 0,
        scale: selected && !reduced ? 1.02 : 1,
      }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: selected ? -10 : 10 }}
      transition={{ duration: reduced ? 0 : 0.2 }}
      className={styles.card}
      data-selected={selected}
    >
      <Poster
        movie={movie}
        posterUrl={posterUrl}
        sizes="(max-width: 767px) 42vw, (max-height: 960px) 27vh, 400px"
      />
      <h2 title={movie.title}>
        <span>{movie.title}</span>
      </h2>
      <MovieInfo movie={movie} avatarURL={avatarURL} />
      <button
        type="button"
        onClick={onSelect}
        disabled={locked}
        aria-label={t("chooseMovie", { title: movie.title })}
        className="absolute inset-0 w-full cursor-pointer disabled:cursor-default"
      />
    </motion.article>
  );
}
