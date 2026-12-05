import { RelatedSimilarMovieList } from "@/components/movie/movie-page/related-similar-list";
import SimilarMoviesFetcher from "@/components/movie/movie-page/similar-movies-fetcher";
import type { RelatedMovieOut } from "@/orval_api/model";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  relatedMovies?: RelatedMovieOut[] | null;
  posterUrl: string;
  currentMovieKey: string;
  movieKey: string;
};

export const RelatedMoviesSidebar = ({
  relatedMovies,
  posterUrl,
  currentMovieKey,
  movieKey,
}: Props) => {
  return (
    <div className="min-w-0">
      <MoviePageSurface className="w-full p-3 sm:p-4">
        {relatedMovies?.length ? (
          <RelatedSimilarMovieList
            type="related"
            movies={relatedMovies}
            posterUrl={posterUrl}
            currentMovieKey={currentMovieKey}
          />
        ) : (
          <SimilarMoviesFetcher movieKey={movieKey} />
        )}
      </MoviePageSurface>
    </div>
  );
};
