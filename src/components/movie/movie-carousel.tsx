"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import { useTranslations } from "next-intl";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import type {
  MovieCarousel,
  MovieCarouselListMovieFilter,
} from "@/orval_api/model";
import { TooltipWrapper } from "../my-custom-ui/tooltip-wrapper";
import { CrystalFacets } from "@/components/my-custom-ui/crystal-facets/crystal-facets";
import { useCarouselDepth } from "@/components/my-custom-ui/crystal-carousel/use-carousel-depth";
import { ChevronLeft, ChevronRight, InfoIcon } from "lucide-react";
import styles from "./movie-carousel.module.css";

type Props = {
  name: string;
  movies: MovieCarousel[];
  posterURL: string;
  avatarURL: string;
  movieFilter?: MovieCarouselListMovieFilter;
  type?: string;
  delay?: number;
};
function PosterImage({ src }: { src?: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`${styles.poster} relative h-full shrink-0`}>
      {src && !loaded && <Skeleton className="absolute inset-0" />}
      {src && (
        <Image
          src={src}
          alt=""
          className={`object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
          fill
          sizes="(min-width: 768px) 140px, 110px"
          ref={(img) => {
            if (img?.complete) setLoaded(true);
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
      )}
    </div>
  );
}

export function MoviesCarousel({
  name,
  movies,
  posterURL,
  avatarURL,
  movieFilter,
  type,
  delay = 12000,
}: Props) {
  const t = useTranslations("HomePage");
  const [api, setApi] = useState<CarouselApi>();
  const [selectedSnap, setSelectedSnap] = useState(0);
  const [snapCount, setSnapCount] = useState(0);
  const plugin = useRef(Autoplay({ delay }));

  useCarouselDepth(api);

  useEffect(() => {
    if (!api) return;

    const update = () => {
      setSnapCount(api.scrollSnapList().length);
      setSelectedSnap(api.selectedScrollSnap());
    };

    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <div className="w-full min-w-0" aria-label="movies-carousel">
      <h2 className="ts-section-marker text-ts-fg mb-3 text-lg font-semibold sm:text-xl">
        <span>{movieFilter ? `${type}: ${movieFilter.name}` : name}</span>

        {movieFilter && (
          <TooltipWrapper content={movieFilter?.description}>
            <InfoIcon className="h-4 w-4" />
          </TooltipWrapper>
        )}
      </h2>

      <Carousel
        className={styles.stage}
        data-trio={movies.length >= 3}
        setApi={setApi}
        plugins={[plugin.current]}
        onMouseEnter={() => snapCount > 1 && plugin.current.stop()}
        onMouseLeave={() => snapCount > 1 && plugin.current.play()}
        opts={{
          loop: true,
          align: "center",
          containScroll: false,
          duration: 22,
          breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
        }}
      >
        <CarouselContent className="relative ml-0">
          {movies.map((movie, index) => (
            <CarouselItem
              key={movie.key}
              className={styles.slide}
              data-focused={index === selectedSnap}
            >
              <div className={styles.panel}>
                <Link
                  className={styles.cardLink}
                  prefetch={false}
                  href={`/movies/${movie.key}`}
                >
                  <Card className={styles.card}>
                    {/* Limit detailed SVG facets to the focused card and its neighbors. */}
                    {(index === selectedSnap ||
                      index === (selectedSnap + 1) % movies.length ||
                      index ===
                        (selectedSnap + movies.length - 1) % movies.length) && (
                      <CrystalFacets />
                    )}
                    <CardContent className={styles.content}>
                      <PosterImage
                        src={
                          movie.poster
                            ? `${posterURL}/posters/${movie.poster}`
                            : undefined
                        }
                      />
                      <div className={styles.details}>
                        <h3
                          title={movie.title}
                          className="truncate leading-tight font-semibold"
                        >
                          {movie.title}
                        </h3>
                        <p className={styles.metadata}>
                          {[
                            movie.release_date &&
                              new Date(movie.release_date).getFullYear(),
                            movie.duration,
                            movie.location,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <p className="line-clamp-2">{movie.description}</p>
                        <p className={styles.metadata}>
                          {movie.genres.map((genre) => genre.name).join(" · ")}
                        </p>
                        <div className="flex min-w-0 items-center gap-1 overflow-hidden">
                          <div className="flex gap-0.5">
                            {movie.directors.map((director) => (
                              <Image
                                key={director.key}
                                title={director.full_name}
                                src={`${avatarURL}/directors/${director.avatar_url}`}
                                alt={director.full_name}
                                className={`${styles.avatar} size-6 shrink-0 rounded-full object-cover`}
                                height={50}
                                width={50}
                                blurDataURL="/static/blur-image.webp"
                                placeholder="blur"
                                loading="lazy"
                              />
                            ))}
                          </div>
                          {!!movie.directors.length &&
                            !!movie.actors.length && (
                              <Separator
                                className="mx-1 h-4"
                                orientation="vertical"
                              />
                            )}
                          <div className="flex gap-0.5">
                            {movie.actors.slice(0, 5).map((actor) => (
                              <Image
                                key={actor.key}
                                title={actor.full_name}
                                src={`${avatarURL}/actors/${actor.avatar_url}`}
                                alt={actor.full_name}
                                className={`${styles.avatar} size-6 shrink-0 rounded-full object-cover`}
                                height={50}
                                width={50}
                                blurDataURL="/static/blur-image.webp"
                                placeholder="blur"
                                loading="lazy"
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {snapCount > 1 && (
          <>
            <Button
              variant="transparent"
              size="icon"
              className={styles.arrow}
              aria-label={t("carouselPrevious")}
              onClick={() => api?.scrollPrev()}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="transparent"
              size="icon"
              className={styles.arrow}
              aria-label={t("carouselNext")}
              onClick={() => api?.scrollNext()}
            >
              <ChevronRight />
            </Button>
            <div className={styles.dots}>
              {Array.from({ length: snapCount }, (_, index) => (
                <Button
                  key={index}
                  type="button"
                  variant="transparent"
                  size="icon"
                  className={styles.dot}
                  aria-label={t("carouselGoToSlide", { number: index + 1 })}
                  aria-current={index === selectedSnap ? "true" : undefined}
                  onClick={() => api?.scrollTo(index)}
                >
                  <span />
                </Button>
              ))}
            </div>
          </>
        )}
      </Carousel>
    </div>
  );
}
