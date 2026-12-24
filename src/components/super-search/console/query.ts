import type { ItemFields } from "@/components/my-custom-ui/items-list-selector";
import { DEFAULT_RANGE, extractWord } from "@/lib/utils";
import { FilterSchema } from "@/types/search-params-schema";
import {
  type FilterEnum,
  SortBy,
  SortOrder,
  type MovieFiltersListOut,
} from "@/orval_api/model";
import { CriteriaEnum } from "@/components/movie/rating/utils";

export const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 100;
export const PAGE_SIZES = [12, DEFAULT_PAGE_SIZE, 48, 72, 96, MAX_PAGE_SIZE];

/**
 * Keep valid sizes from shared links in sync with the API and menu.
 * @example resolvePageSize(120) // 100
 */
export function resolvePageSize(size: number | undefined) {
  return size && Number.isSafeInteger(size) && size > 0
    ? Math.min(size, MAX_PAGE_SIZE)
    : DEFAULT_PAGE_SIZE;
}

export const DEFAULT_SORT = SortBy.id;
export const DEFAULT_ORDER = SortOrder.desc;
export const CRITERIA = Object.values(CriteriaEnum);
const QUICK_FILTERS = [
  "rating",
  "duration",
  ...CRITERIA,
  "exact_match",
  "inner_exact_match",
];

const sources = {
  genre: "genres",
  subgenre: "subgenres",
  specification: "specifications",
  keyword: "keywords",
  action_time: "action_times",
  visual_profile: "visual_profile_categories",
  actor: "actors",
  director: "directors",
  character: "characters",
  shared_universe: "shared_universes",
} as const satisfies Record<FilterEnum, keyof MovieFiltersListOut>;

export const categories = Object.keys(sources) as FilterEnum[];

export type Catalog = Record<FilterEnum, ItemFields[]>;

/**
 * Rank each catalog once so previews and searches agree, preserving the
 * server's order for equal counts and keeping uncounted entries last.
 * @example const topGenres = rankCategories(filters).genre.slice(0, 3)
 */
export function rankCategories(filters: MovieFiltersListOut): Catalog {
  const result = {} as Catalog;
  for (const key of categories) {
    result[key] = [...filters[sources[key]]].sort(
      (a, b) => (b.movie_count ?? -1) - (a.movie_count ?? -1),
    );
  }
  return result;
}

const rangeCategories = new Set<FilterEnum>([
  "genre",
  "subgenre",
  "specification",
  "keyword",
  "action_time",
]);
export const supportsRange = (category: FilterEnum) =>
  rangeCategories.has(category);

export type Selection = {
  param: string;
  value: string;
  category?: FilterEnum;
  key: string;
  name: string;
  excluded: boolean;
};

/**
 * Decode repeated filters without conflating similar keys or stripping
 * parentheses from people. Keep unknown values removable on shared links.
 * @example selections(new URLSearchParams("genre=action(10,100)"), catalog)
 */
export function selections(params: URLSearchParams, catalog: Catalog) {
  const result: Selection[] = [];
  for (const [param, value] of params) {
    if (!value) continue;
    const excluded = param.startsWith("exclude_");
    if (Object.hasOwn(FilterSchema.shape, param)) {
      const category = param.replace(/^exclude_/, "") as FilterEnum;
      const key = supportsRange(category) ? extractWord(value) : value;
      const name =
        catalog[category].find((item) => item.key === key)?.name ?? key;
      result.push({ param, value, category, key, name, excluded });
    } else if (QUICK_FILTERS.includes(param) && value !== "false") {
      result.push({ param, value, key: param, name: param, excluded });
    }
  }
  return result;
}

/**
 * Toggle a value, replacing the opposite mode in the same navigation.
 * Removing a genre also removes its selected child subgenres.
 * @example toggleValue(params, catalog, "genre", "action", true)
 */
export function toggleValue(
  params: URLSearchParams,
  catalog: Catalog,
  category: FilterEnum,
  key: string,
  exclude = false,
) {
  const matches = selections(params, catalog).filter(
    (item) => item.category === category && item.key === key,
  );
  for (const item of matches) {
    params.delete(item.param, item.value);
    if (category === "genre" && !item.excluded) {
      const children = new Set(
        catalog.subgenre
          .filter((sub) => sub.parent_genre_key === key)
          .map((sub) => sub.key),
      );
      for (const value of params.getAll("subgenre")) {
        if (children.has(extractWord(value))) params.delete("subgenre", value);
      }
    }
  }
  if (matches.some((item) => item.excluded === exclude)) return;
  if (exclude) params.append(`exclude_${category}`, key);
  else
    params.append(
      category,
      supportsRange(category) ? `${key}(${DEFAULT_RANGE.join()})` : key,
    );
}

/**
 * Keep presentation preferences when clearing filters, including repeated
 * URL keys. Page numbers only make sense for a particular result set.
 * @example clearFilters(new URLSearchParams("size=24&genre=action&page=2"))
 */
export function clearFilters(params: URLSearchParams) {
  for (const name of [
    ...Object.keys(FilterSchema.shape),
    ...QUICK_FILTERS,
    "page",
  ])
    params.delete(name);
}

/**
 * A percentage sort must target a currently included named filter.
 * Strip range suffixes only on categories that support them.
 * @example validSortFilter("genre:action", key => params.getAll(key))
 */
export function validSortFilter(
  id: string | null | undefined,
  values: (category: FilterEnum) => string[],
) {
  return categories.some(
    (category) =>
      id?.startsWith(category + ":") &&
      values(category).some(
        (value) =>
          value &&
          id ===
            `${category}:${supportsRange(category) ? extractWord(value) : value}`,
      ),
  );
}
