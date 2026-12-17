import { cache } from "react";
import { auth } from "@/auth";
import dynamic from "next/dynamic";
import { getLocale } from "next-intl/server";

import { checkIfAdmin, checkIfOwner } from "@/proxy";
import { AVATAR_URL, backendURL, POSTER_URL } from "@/lib/constants";
import { Language } from "@/orval_api/model";
import { getMovies } from "@/orval_api/movies/movies";

import { LastWatchedWrapper } from "@/components/layout/last-watched-wrapper";
import { MovieInfo } from "@/components/movie/movie-page/info/movie-info";
import { MovieFiltersdata } from "@/components/movie/movie-page/components/movie-filters-data";
import { MovieContent } from "@/components/movie/movie-page/components/movie-content";
import { RelatedMoviesSidebar } from "@/components/movie/movie-page/components/related-movies-sidebar";
import { SharedUniverseSection } from "@/components/movie/movie-page/components/shared-universe-section";
import { MoviePoster } from "@/components/movie/movie-page/components/movie-poster";
import { ShareLinkButtons } from "@/components/movie/movie-page/components/share-link-buttons";

import type { PageProps } from "@/types/general";
import type { Metadata } from "next";
import { CopyButton } from "@/components/movie/movie-page/components/copy-button";
import { RatingSection } from "@/components/movie/movie-page/components/rating-section";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";
import { ArchitecturalDivider } from "@/components/my-custom-ui/architectural-divider/architectural-divider";

import { EnergySeparator } from "@/components/my-custom-ui/energy-separator/energy-separator";

const SimilarMoviesFetcher = dynamic(
  () => import("@/components/movie/movie-page/similar-movies-fetcher"),
);

const posterUrl = POSTER_URL || "";
const avatarUrl = AVATAR_URL || "";

/** Prevent two requests to the backend */
const getMovie = cache(async (slug: string) => {
  const session = await auth();
  const locale = await getLocale();
  const lang = Language[locale as keyof typeof Language];

  const { aPIGetMovie } = getMovies();
  const { data } = await aPIGetMovie(
    slug,
    {
      lang,
      user_uuid: session?.user.uuid,
    },
    backendURL,
  );
  return data;
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  const movie = await getMovie(slug);

  return {
    title: `${movie.title} (${new Date(movie.release_date).getFullYear()})`,
    description: movie.description || "No description available.",
    openGraph: {
      images: [`${posterUrl}/posters/${movie.poster}`],
    },
  };
}

export default async function MoviePage({ params }: PageProps) {
  const { slug: movie_key } = await params;

  const session = await auth();
  const locale = await getLocale();
  const lang = Language[locale as keyof typeof Language];

  const movie = await getMovie(movie_key);

  const isAdmin = checkIfAdmin(session?.user.role);
  const isOwner = checkIfOwner(session?.user.role);

  return (
    <LastWatchedWrapper movieKey={movie_key} poster={movie.poster}>
      <div className="w-full min-w-0 overflow-x-clip">
        <div className="container mx-auto w-full max-w-450 min-w-0 px-4 py-3 lg:px-0">
          <div className="mb-5 flex items-center gap-3">
            <ArchitecturalDivider
              className="relative flex-1"
              leftClassName="absolute top-1/2 right-full w-32 max-w-32 -translate-y-1/2 mr-2"
              rightClassName="hidden sm:block"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="ts-section-marker min-w-0 text-2xl leading-tight font-bold sm:text-3xl">
                    {movie.title}
                  </h1>
                  <CopyButton label={movie.title} />
                  {movie.title_en && <CopyButton label={movie.title_en} />}
                </div>
              </div>
            </ArchitecturalDivider>
            <ShareLinkButtons
              movieKey={movie_key}
              movieTitle={movie.title}
              createdAt={movie.created_at}
              updatedAt={movie.updated_at}
              posterUrl={posterUrl}
              avatarUrl={avatarUrl}
              isAdmin={isAdmin}
              movieData={{
                budget: movie.budget,
                domestic_gross: movie.domestic_gross,
                worldwide_gross: movie.worldwide_gross,
                actors: movie.actors,
                directors: movie.directors,
                poster: movie.poster,
                related_movies: movie.related_movies,
              }}
            />
          </div>
          <main className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(19rem,1fr)]">
            <div className="flex min-w-0 flex-col gap-6">
              <MoviePageSurface className="p-3 sm:p-4">
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-[minmax(9rem,0.32fr)_minmax(0,0.68fr)]">
                  <MoviePoster
                    movieKey={movie_key}
                    isAdmin={isAdmin}
                    posterUrl={posterUrl}
                    poster={movie.poster}
                    posterColors={movie.poster_colors}
                    title={movie.title}
                  />
                  <div className="flex min-w-0 flex-col justify-between">
                    <MovieFiltersdata
                      movieKey={movie_key}
                      genres={movie.genres}
                      subgenres={movie.subgenres}
                      specifications={movie.specifications}
                      keywords={movie.keywords}
                      actionTimes={movie.action_times}
                      isOwner={isOwner}
                    />
                    <EnergySeparator className="my-2" />
                    <MovieInfo
                      data={movie}
                      lang={lang}
                      isOwner={isOwner}
                      avatarURL={avatarUrl}
                    />
                  </div>
                </div>
              </MoviePageSurface>
              <MovieContent
                data={movie}
                avatarUrl={avatarUrl}
                isOwner={isOwner}
              />
            </div>
            <aside className="flex min-w-0 flex-col gap-4">
              <RelatedMoviesSidebar
                relatedMovies={movie.related_movies}
                posterUrl={posterUrl}
                currentMovieKey={movie.key}
                movieKey={movie_key}
              />
              <RatingSection data={movie} isOwner={isOwner} isAdmin={isAdmin} />
            </aside>
          </main>

          <div className="mt-6 flex flex-col justify-between gap-5 xl:flex-row">
            <SharedUniverseSection
              sharedUniverse={movie.shared_universe}
              sharedUniverseOrder={movie.shared_universe_order}
              movieKey={movie.key}
              posterUrl={posterUrl}
            />
            {!!movie.related_movies?.length && (
              <MoviePageSurface className="mx-auto mb-4 flex w-full min-w-0 flex-col p-4">
                <SimilarMoviesFetcher
                  movieKey={movie_key}
                  bottom
                  hasSharedUniverse={!!movie.shared_universe}
                />
              </MoviePageSurface>
            )}
          </div>

          <EnergySeparator className="my-8 [--ts-flow-extension:0px] lg:[--ts-flow-extension:168px]" />
        </div>
      </div>
    </LastWatchedWrapper>
  );
}
