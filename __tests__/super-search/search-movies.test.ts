import { expect, test, vi } from "vitest";
import { searchMovies } from "@/components/super-search/results/search-movies";

const request = vi.hoisted(() => vi.fn());

vi.mock("@/app/(app)/services/global-api", () => ({
  fetchSettings: async () => ({ lang: "en", backendURL: {} }),
  getSession: async () => null,
}));
vi.mock("@/orval_api/movies/movies", () => ({
  getMovies: () => ({ aPISuperSearchMovies: request }),
}));

test("Super Search sends dynamic page sizes and repeated exclusions to the API", async () => {
  const filters = { exclude_actor: ["first", "second"] };
  request.mockResolvedValue({ data: { items: [], pages: 2 } });

  for (const [size, expected] of [
    [undefined, 12],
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
