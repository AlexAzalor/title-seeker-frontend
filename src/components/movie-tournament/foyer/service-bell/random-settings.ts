import { shuffle } from "../../bracket";
import type { FilterOption, Settings } from "../../types";

type Options = {
  genres: FilterOption[];
  specifications: FilterOption[];
  popular: string[];
  universes: string[];
};

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function drawKeys(options: string[], maximum = options.length) {
  const keys = [...new Set(options)];
  const count = Math.floor(
    Math.random() * (Math.min(keys.length, maximum) + 1),
  );
  return shuffle(keys).slice(0, count);
}

/**
 * Sample each side separately, reserving included keys so they cannot conflict.
 * @example drawFilters(genres)
 */
function drawFilters(options: FilterOption[]) {
  const keys = options.map(({ key }) => key);
  const included = drawKeys(keys, 3);
  const excluded = drawKeys(
    keys.filter((key) => !included.includes(key)),
    3,
  );
  return { included, excluded };
}

/**
 * Reroll filters and exclusions independently of bracket size and availability.
 * @example setSettings(randomSettings(settings, options))
 */
export function randomSettings(
  settings: Settings,
  { genres, specifications, popular, universes }: Options,
): Settings {
  const genre = drawFilters(genres);
  const specification = drawFilters(specifications);
  const thresholds = [60, 80, 100];

  return {
    ...settings,
    include_genres: genre.included,
    exclude_genres: genre.excluded,
    genre_threshold: pick(thresholds),
    include_specifications: specification.included,
    exclude_specifications: specification.excluded,
    specification_threshold: pick(thresholds),
    exclude_movies: drawKeys(popular),
    exclude_shared_universes: drawKeys(universes),
  };
}
