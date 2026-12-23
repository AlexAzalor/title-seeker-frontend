import type { PropsWithChildren } from "react";
import { fetchSettings } from "@/app/(app)/services/global-api";
import { getMovies } from "@/orval_api/movies/movies";
import { SearchConsole } from "./console/search-console";
import { rankCategories } from "./console/query";

export const FilterFetchWrapper = async ({ children }: PropsWithChildren) => {
  const { lang, backendURL } = await fetchSettings();
  const { data } = await getMovies().aPIGetMovieFilters({ lang }, backendURL);

  return (
    <SearchConsole catalog={rankCategories(data)}>{children}</SearchConsole>
  );
};
