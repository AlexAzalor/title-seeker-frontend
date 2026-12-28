import { expect, test, vi } from "vitest";
import { DEFAULT_PAGE_SIZE } from "@/components/super-search/console/query";
import { searchMovies } from "@/components/super-search/results/search-movies";
import { getFocusDetails } from "@/components/super-search/results/focus-view/focus-details";

const request = vi.hoisted(() => vi.fn());
const profiles = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ unstable_cache: (load: unknown) => load }));
vi.mock("@/orval_api/visual-profile/visual-profile", () => ({
  getVisualProfile: () => ({ aPIGetVisualProfiles: profiles }),
}));
const preview = vi.hoisted(() => vi.fn());

vi.mock("@/app/(app)/services/global-api", () => ({
  fetchSettings: async () => ({ lang: "en", backendURL: {} }),
  getSession: async () => null,
}));
vi.mock("@/orval_api/movies/movies", () => ({
  getMovies: () => ({
    aPISuperSearchMovies: request,
    aPIGetMovieFocusPreview: preview,
  }),
}));

test("Super Search sends dynamic page sizes and repeated exclusions to the API", async () => {
  const filters = { exclude_actor: ["first", "second"] };
  request.mockResolvedValue({ data: { items: [], pages: 2 } });

  for (const [size, expected] of [
    [undefined, DEFAULT_PAGE_SIZE],
    ["12", 12],
    ["36", 36],
    ["120", 100],
  ] as const) {
    await searchMovies({ ...filters, size });
    expect(request).toHaveBeenLastCalledWith(
      expect.objectContaining({ ...filters, page: 1, size: expected }),
      expect.objectContaining({ paramsSerializer: { indexes: null } }),
    );
  }
});

test("comparison forwards valid filter sorts and drops stale identifiers", async () => {
  request.mockResolvedValue({ data: { items: [] } });
  const params = {
    comparison: "true",
    genre: ["action(10,100)", "drama(10,100)"],
    sort_by: "percentage_match",
    sort_filter: "genre:action",
    sort_order: "asc",
    size: "9",
  };
  await searchMovies(params);
  expect(request.mock.lastCall?.[0]).toMatchObject({
    ...params,
    comparison: true,
    size: 9,
  });
  await searchMovies({ ...params, genre: "drama(10,100)" });
  expect(request.mock.lastCall?.[0]).not.toHaveProperty("sort_filter");
  expect(request.mock.lastCall?.[0].sort_by).not.toBe("percentage_match");
});

test("regular search keeps large result pages without adding comparison work", async () => {
  request.mockResolvedValue({ data: { items: [] } });
  await searchMovies({
    size: "96",
    page: "2",
    genre: "action(10,100)",
    sort_by: "percentage_match",
    sort_filter: "genre:action",
  });
  const params = request.mock.lastCall?.[0];
  expect(params).toMatchObject({ size: 96, page: 2 });
  expect(params).not.toHaveProperty("comparison");
  expect(params).not.toHaveProperty("sort_filter");
  expect(params.sort_by).not.toBe("percentage_match");
});

test("Focus View requests only the localized preview without a user identifier", async () => {
  const data = {
    description: "Synopsis",
    genres: [],
    actors: [],
    directors: [],
    criteria: [],
  };
  preview.mockResolvedValue({ data });
  expect(await getFocusDetails("the-matrix")).toEqual(data);
  expect(preview).toHaveBeenCalledWith("the-matrix", { lang: "en" }, {});
});

test("Focus View identifies a category only by a unique set of profile criteria", async () => {
  const criteria = [{ key: "lighting" }, { key: "color" }];
  const category = { name: "Atmosphere", criteria };
  preview.mockResolvedValue({ data: { criteria: [...criteria].reverse() } });
  profiles.mockResolvedValueOnce({
    data: { items: [category, { name: "Other", criteria: [criteria[0]] }] },
  });
  expect((await getFocusDetails("film")).categoryName).toBe("Atmosphere");

  profiles.mockResolvedValueOnce({
    data: { items: [category, { name: "Other", criteria }] },
  });
  expect((await getFocusDetails("film")).categoryName).toBeUndefined();
});
