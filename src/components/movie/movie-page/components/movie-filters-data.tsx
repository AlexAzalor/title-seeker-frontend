import type { MovieFilterItem } from "@/orval_api/model";
import { GenresList } from "@/components/movie/movie-page/genres-list";
import { MovieFilterList } from "@/components/movie/movie-page/movie-filter-list";

type Props = {
  movieKey: string;
  genres: MovieFilterItem[];
  subgenres?: MovieFilterItem[];
  specifications: MovieFilterItem[];
  keywords: MovieFilterItem[];
  actionTimes: MovieFilterItem[];
  isOwner: boolean;
};

const FILTER_DENSITY_THRESHOLDS = {
  comfortable: 8,
  compact: 13,
} as const;

/**
 * Selects one density for all filter categories, including an empty block.
 * @example getFilterDensity(9) // "compact"
 */
const getFilterDensity = (totalFilters: number) => {
  if (totalFilters <= FILTER_DENSITY_THRESHOLDS.comfortable) {
    return "comfortable";
  }
  if (totalFilters <= FILTER_DENSITY_THRESHOLDS.compact) {
    return "compact";
  }
  return "dense";
};

export const MovieFiltersdata = ({
  movieKey,
  genres,
  subgenres,
  specifications,
  keywords,
  actionTimes,
  isOwner,
}: Props) => (
  <div
    className="ts-filter-block ts-filter-panel ts-filter-crystal"
    data-density={getFilterDensity(
      genres.length +
        (subgenres?.length ?? 0) +
        specifications.length +
        keywords.length +
        actionTimes.length,
    )}
  >
    <GenresList
      movieKey={movieKey}
      genres={genres}
      subgenres={subgenres || []}
      isOwner={isOwner}
    />

    <MovieFilterList
      movieKey={movieKey}
      specifications={specifications}
      keywords={keywords}
      action_times={actionTimes}
      isOwner={isOwner}
    />
  </div>
);
