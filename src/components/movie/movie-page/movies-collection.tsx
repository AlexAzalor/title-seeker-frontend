"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import type { SharedUniverseOut } from "@/orval_api/model";

type Props = {
  data: SharedUniverseOut;
  posterUrl: string;
  currentMovieKey: string;
  index: number;
};

export const MoviesCollection = ({
  data,
  posterUrl,
  currentMovieKey,
  index,
}: Props) => {
  const activeIndex = data.movies.findIndex(
    (movie) => movie.key === currentMovieKey,
  );
  const hasCarousel = data.movies.length >= 6;
  const movies = data.movies.map((movie) => {
    const link = (
      <Link
        prefetch={false}
        href={`/movies/${movie.key}#movie`}
        title={movie.title}
        scroll
        className={cn(
          "dark:hover:bg-main-dark-hover flex min-w-0 flex-col gap-1 rounded-xl transition-all duration-200 select-none hover:bg-neutral-100",
          currentMovieKey === movie.key && "pointer-events-none",
        )}
      >
        <Image
          src={`${posterUrl}/posters/${movie.poster}`}
          alt="Movie poster"
          className={cn(
            "aspect-[2/3] w-full rounded-lg object-cover",
            currentMovieKey === movie.key &&
              "border-ts-blue border shadow-[0_0_6px_var(--ts-blue)]",
          )}
          height={240}
          width={160}
          blurDataURL="/static/blur-image.webp"
          placeholder="blur"
          loading="lazy"
        />

        <div className="w-full truncate text-sm">
          {movie.order}. {movie.title}
        </div>
      </Link>
    );
    const className =
      "basis-[40%] pr-2 pl-0 sm:basis-[25%] md:basis-[20%] lg:basis-[18.181818%]";

    return hasCarousel ? (
      <CarouselItem key={movie.key} className={className}>
        {link}
      </CarouselItem>
    ) : (
      <div
        key={movie.key}
        className={cn("min-w-0 shrink-0", className, "lg:basis-[168px]")}
      >
        {link}
      </div>
    );
  });

  if (!hasCarousel) {
    return (
      <div
        aria-label="movies-collection"
        className="flex w-full flex-wrap justify-center gap-y-2"
      >
        {movies}
      </div>
    );
  }

  return (
    <Carousel
      aria-label="movies-collection"
      className="w-full"
      opts={{
        align: "start",
        dragFree: true,
        startIndex: activeIndex >= 0 ? activeIndex : index,
      }}
    >
      <CarouselContent className="ml-0 cursor-grab active:cursor-grabbing">
        {movies}
      </CarouselContent>
    </Carousel>
  );
};
