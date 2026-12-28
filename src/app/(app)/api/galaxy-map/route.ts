import { isAxiosError } from "axios";
import { fetchSettings, getSession } from "@/app/(app)/services/global-api";
import type { GalaxyMapIn, GalaxyMapExploreIn } from "@/orval_api/model";
import { getMovies } from "@/orval_api/movies/movies";

/**
 * Forward cancellation and resolve personalization exclusively from the session.
 * @example fetch("/api/galaxy-map", { method: "POST", body: JSON.stringify(filters), signal })
 */
export async function POST(request: Request) {
  try {
    const body: GalaxyMapIn | GalaxyMapExploreIn = await request.json();
    if (!body || typeof body !== "object")
      return new Response(null, { status: 400 });
    const { lang, backendURL } = await fetchSettings();
    const options = { ...backendURL, signal: request.signal };
    const api = getMovies();
    const result =
      "focus_key" in body
        ? await api.aPIMovieGalaxyMapSimilar(body, options)
        : await api.aPIMovieGalaxyMap(
            body,
            { lang, user_uuid: (await getSession())?.uuid },
            options,
          );
    return Response.json(result.data, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    const status = isAxiosError(error)
      ? error.response?.status
      : error instanceof SyntaxError
        ? 400
        : undefined;
    return new Response(null, { status: status ?? 502 });
  }
}
