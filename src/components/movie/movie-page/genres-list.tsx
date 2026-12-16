"use client";

import { useState, createContext } from "react";
import { FilterEnum, type MovieFilterItem } from "@/orval_api/model";
import { MovieFilter } from "@/components/movie/movie-page/movie-filter";

type Props = {
  movieKey: string;
  genres: MovieFilterItem[];
  subgenres?: MovieFilterItem[];
  isOwner: boolean;
};
export const GenreContext = createContext<{
  onMouseEnter: (key: string) => void;
  onMouseLeave: (key: null) => void;
  hoveredGenre?: string | null;
  hoveredSubgenre?: string | null;
}>({
  onMouseEnter: () => {},
  onMouseLeave: () => {},
  hoveredGenre: null,
  hoveredSubgenre: null,
});
export const GenresList = ({ movieKey, genres, subgenres, isOwner }: Props) => {
  const [hoveredGenre, setHoveredGenre] = useState<string | null>(null);
  const [hoveredSubgenre, setHoveredSubgenre] = useState<string | null>(null);

  return (
    <div
      className="ts-filter-categories flex flex-wrap items-start"
      aria-label="genres-list"
      data-layout={
        genres.length + (subgenres?.length ?? 0) <= 4
          ? "four-filters"
          : undefined
      }
    >
      <GenreContext
        value={{
          onMouseEnter: (key: string) => setHoveredGenre(key),
          onMouseLeave: () => setHoveredGenre(null),
          hoveredSubgenre,
        }}
      >
        <MovieFilter
          movieKey={movieKey}
          data={genres}
          filterKey={FilterEnum.genre}
          subgenres={subgenres}
          isOwner={isOwner}
        />
      </GenreContext>

      {!!subgenres?.length && (
        <GenreContext
          value={{
            onMouseEnter: (key: string) => setHoveredSubgenre(key),
            onMouseLeave: () => setHoveredSubgenre(null),
            hoveredGenre,
          }}
        >
          <MovieFilter
            movieKey={movieKey}
            data={subgenres}
            filterKey={FilterEnum.subgenre}
            isOwner={isOwner}
          />
        </GenreContext>
      )}
    </div>
  );
};
