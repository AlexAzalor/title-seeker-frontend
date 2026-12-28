"use server";

import { unstable_cache } from "next/cache";
import { fetchSettings } from "@/app/(app)/services/global-api";
import type { Language, MovieFocusPreviewOut } from "@/orval_api/model";
import { getVisualProfile } from "@/orval_api/visual-profile/visual-profile";
import { getMovies } from "@/orval_api/movies/movies";

export type FocusDetails = MovieFocusPreviewOut & { categoryName?: string };

/**
 * Share the public category catalog across previews for the same locale.
 * @example const categories = await getCategories("en", backendURL.baseURL)
 */
const getCategories = unstable_cache(
  async (lang: Language, baseURL?: string) => {
    const { data } = await getVisualProfile().aPIGetVisualProfiles(
      { lang },
      { baseURL },
    );
    return data.items;
  },
  ["focus-profile-categories"],
  { revalidate: 300 },
);

/**
 * Load the localized preview without recording a movie page visit.
 * @example const preview = await getFocusDetails("the-matrix")
 */
export async function getFocusDetails(key: string): Promise<FocusDetails> {
  if (!key || key === "." || key === "..") throw new Error("Invalid movie key");
  const { lang, backendURL } = await fetchSettings();
  const { data } = await getMovies().aPIGetMovieFocusPreview(
    encodeURIComponent(key),
    { lang },
    backendURL,
  );
  if (!data.criteria.length) return data;

  // The preview omits the category. Individual axes can belong to several
  // categories, so require a unique match across the entire set of keys.
  const categories = await getCategories(lang, backendURL.baseURL).catch(
    () => [],
  );
  const keys = new Set(data.criteria.map(({ key }) => key));
  const matches = categories.filter(
    ({ criteria }) =>
      criteria.length === keys.size &&
      criteria.every(({ key }) => keys.has(key)),
  );
  return matches.length === 1
    ? { ...data, categoryName: matches[0].name }
    : data;
}
