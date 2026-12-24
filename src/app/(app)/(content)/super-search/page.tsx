import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { SearchResults } from "@/components/super-search/results/search-results";
import { searchMovies } from "@/components/super-search/results/search-movies";
import { hasSearchFilters } from "@/lib/utils";
import type { SearchParams } from "@/types/general";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Search");
  return { title: t("superShort") };
}

export default async function SuperSearchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  if (!hasSearchFilters(params)) return null;
  const [locale, data] = await Promise.all([getLocale(), searchMovies(params)]);
  // Keep the comparison scroller mounted when sorting resets the page.
  const resultKey = { ...params };
  if (params.comparison === "true") {
    delete resultKey.sort_by;
    delete resultKey.sort_filter;
    delete resultKey.sort_order;
    delete resultKey.page;
  }
  return (
    <SearchResults key={JSON.stringify([locale, resultKey])} data={data} />
  );
}
