import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { RelatedMovie } from "@/orval_api/model";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { RelatedSimilarListHeader } from "./related-similar-list-header";

type Props = {
  movies: {
    key: string;
    poster: string;
    title: string;
    relation_type?: RelatedMovie;
    similarity_score?: number;
  }[];
  posterUrl: string;
  currentMovieKey: string;
  type: "related" | "similar";
  bottom?: boolean;
  hasSharedUniverse?: boolean;
};

export const RelatedSimilarMovieList = ({
  type,
  movies,
  posterUrl,
  currentMovieKey,
  bottom,
  hasSharedUniverse,
}: Props) => {
  const isFooterCarousel = type === "similar" && bottom;
  const hasCarousel =
    isFooterCarousel || movies.length >= (type === "related" ? 7 : 6);
  const movieLinks = movies.map((movie) => {
    const link = (
      <Link
        key={movie.key}
        prefetch={false}
        href={`/movies/${movie.key}#movie`}
        title={
          movie?.similarity_score
            ? `Score: ${movie.similarity_score}`
            : undefined
        }
        className={cn(
          "dark:hover:bg-main-dark-hover flex min-w-0 flex-col gap-1 rounded-xl transition-all duration-200 select-none hover:bg-neutral-100",
          currentMovieKey === movie.key && "pointer-events-none",
        )}
      >
        <Image
          src={`${posterUrl}/posters/${movie.poster}`}
          alt="Movie poster"
          height={240}
          width={160}
          className={cn(
            "aspect-[2/3] w-full rounded-lg object-cover",
            currentMovieKey === movie.key &&
              "border-ts-blue border shadow-[0_0_6px_var(--ts-blue)]",
          )}
          blurDataURL="/static/blur-image.webp"
          placeholder="blur"
          loading="lazy"
        />
        <div className="w-full truncate text-sm">
          <div className="truncate">{movie.title}</div>
          {type === "related" && (
            <div className="italic">{movie.relation_type}</div>
          )}
        </div>
      </Link>
    );

    return hasCarousel ? (
      <CarouselItem
        key={movie.key}
        className={cn(
          "pr-2 pl-0",
          isFooterCarousel
            ? cn(
                "basis-[40%] sm:basis-[25%] md:basis-[20%]",
                hasSharedUniverse
                  ? "lg:basis-[18.181818%]"
                  : "lg:basis-[9.5238095%]",
              )
            : "basis-[88px]",
        )}
      >
        {link}
      </CarouselItem>
    ) : (
      <div key={movie.key} className="w-[88px] shrink-0 pr-2">
        {link}
      </div>
    );
  });

  return (
    <>
      <RelatedSimilarListHeader
        type={type}
        bottom={bottom}
        currentMovieKey={currentMovieKey}
      />

      {hasCarousel ? (
        <Carousel
          aria-label="related-similar-list"
          className="w-full"
          opts={{ align: "start", dragFree: true }}
        >
          <CarouselContent className="ml-0 cursor-grab active:cursor-grabbing">
            {movieLinks}
          </CarouselContent>
        </Carousel>
      ) : (
        <div
          aria-label="related-similar-list"
          className="flex flex-wrap gap-y-2"
        >
          {movieLinks}
        </div>
      )}
    </>
  );
};
