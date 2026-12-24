"use server";

import { z } from "zod";
import { APISuperSearchMoviesSortBy } from "@/orval_api/model";
import { fetchSettings, getSession } from "@/app/(app)/services/global-api";
import { getMovies } from "@/orval_api/movies/movies";
import {
  FilterSchema,
  PaginationParamsSchema,
} from "@/types/search-params-schema";
import type { SearchParams } from "@/types/general";
import {
  DEFAULT_ORDER,
  DEFAULT_SORT,
  resolvePageSize,
  validSortFilter,
} from "../console/query";

const searchPagination = PaginationParamsSchema.extend({
  sort_by: z.nativeEnum(APISuperSearchMoviesSortBy).optional(),
});

/**
 * Load the requested page of Super Search results.
 * Only pass known query fields to the API, resolving the user on the server.
 * @example await searchMovies({ genre: "action(10,100)", page: "2" })
 */
export async function searchMovies(params: Awaited<SearchParams>) {
  const [{ lang, backendURL }, user] = await Promise.all([
    fetchSettings(),
    getSession(),
  ]);
  const filters = FilterSchema.parse(params);
  const { page, size, sort_by, sort_order } = searchPagination.parse(params);
  const read = (name: string) =>
    typeof params[name] === "string" ? params[name] : undefined;
  const comparison = read("comparison") === "true";
  const filter = read("sort_filter");
  const sortFilter =
    comparison &&
    sort_by === "percentage_match" &&
    validSortFilter(filter, (category) => filters[category] ?? [])
      ? filter
      : undefined;
  const { data } = await getMovies().aPISuperSearchMovies(
    {
      ...filters,
      duration: read("duration"),
      rating: read("rating"),
      visual_effects: read("visual_effects"),
      scare_factor: read("scare_factor"),
      humor: read("humor"),
      animation_cartoon: read("animation_cartoon"),
      exact_match: read("exact_match") === "true",
      inner_exact_match: read("inner_exact_match") === "true",
      page: page && Number.isSafeInteger(page) && page > 0 ? page : 1,
      size: resolvePageSize(size),
      ...(comparison && { comparison }),
      ...(sortFilter && { sort_filter: sortFilter }),
      sort_by:
        sort_by === "percentage_match" && !sortFilter
          ? DEFAULT_SORT
          : (sort_by ?? DEFAULT_SORT),
      sort_order: sort_order ?? DEFAULT_ORDER,
      lang,
      user_uuid: user?.uuid,
    },
    { ...backendURL, paramsSerializer: { indexes: null } },
  );
  return data;
}
