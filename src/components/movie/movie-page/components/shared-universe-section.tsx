import Link from "next/link";
import { FilterEnum, type MovieOut } from "@/orval_api/model";
import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";
import { MoviesCollection } from "@/components/movie/movie-page/movies-collection";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";
import { ArchitecturalDivider } from "@/components/my-custom-ui/architectural-divider/architectural-divider";

type Props = {
  sharedUniverse?: MovieOut["shared_universe"];
  sharedUniverseOrder?: number | null;
  movieKey: string;
  posterUrl: string;
};

export const SharedUniverseSection = ({
  sharedUniverse,
  sharedUniverseOrder,
  movieKey,
  posterUrl,
}: Props) => {
  if (!sharedUniverse || !sharedUniverseOrder) return null;

  return (
    <MoviePageSurface className="mb-4 flex w-full min-w-0 flex-col p-4">
      <ArchitecturalDivider className="flex-1" rightClassName="hidden sm:block">
        <Link
          href={`/super-search/?${FilterEnum.shared_universe}=${movieKey}`}
          scroll={false}
          className="flex items-center gap-4 p-2 text-2xl"
        >
          {sharedUniverse.name}

          <TooltipWrapper
            content={sharedUniverse.description}
            className="text-center"
          />
        </Link>
      </ArchitecturalDivider>

      <MoviesCollection
        data={sharedUniverse}
        posterUrl={posterUrl}
        currentMovieKey={movieKey}
        index={sharedUniverseOrder - 1}
      />
    </MoviePageSurface>
  );
};
