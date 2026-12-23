"use server";

import { fetchSettings, getSession } from "@/app/(app)/services/global-api";
import { getMovies } from "@/orval_api/movies/movies";
import {
  FilterSchema,
  PaginationParamsSchema,
} from "@/types/search-params-schema";
import type { SearchParams } from "@/types/general";
import { DEFAULT_ORDER, DEFAULT_SORT, PAGE_SIZES } from "../console/query";

/**
 * Load a single page for both the initial server render and Show more.
 * Only pass known query fields to the API, resolving the user on the server.
 * @example await searchMovies({ genre: "action(10,100)", page: "2" })
 */
export async function searchMovies(params: Awaited<SearchParams>) {
  const [{ lang, backendURL }, user] = await Promise.all([
    fetchSettings(),
    getSession(),
  ]);
  const filters = FilterSchema.parse(params);
  const { page, size, sort_by, sort_order } =
    PaginationParamsSchema.parse(params);
  const read = (name: string) =>
    typeof params[name] === "string" ? params[name] : undefined;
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
      size: size && PAGE_SIZES.includes(size) ? size : PAGE_SIZES[0],
      sort_by: sort_by ?? DEFAULT_SORT,
      sort_order: sort_order ?? DEFAULT_ORDER,
      lang,
      user_uuid: user?.uuid,
    },
    { ...backendURL, paramsSerializer: { indexes: null } },
  );
  return data;
}
