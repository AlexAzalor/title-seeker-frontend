import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { SearchConsole } from "@/components/super-search/console/search-console";
import messages from "../../messages/en.json";
import { hasSearchFilters } from "@/lib/utils";
import {
  rankCategories,
  selections,
  toggleValue,
  clearFilters,
} from "@/components/super-search/console/query";
import { SearchProvider } from "@/components/super-search/console/search-context";
import { SearchResults } from "@/components/super-search/results/search-results";
import { searchMovies } from "@/components/super-search/results/search-movies";
import type { MoviePreviewOut } from "@/orval_api/model";

vi.mock("@/components/super-search/results/search-movies", () => ({
  searchMovies: vi.fn(),
}));

afterEach(cleanup);

const catalog = rankCategories({
  genres: [
    {
      key: "drama",
      name: "Drama",
      description: "",
      movie_count: 34,
      subgenres: [],
    },
    {
      key: "action",
      name: "Action",
      description: "",
      movie_count: 100,
      subgenres: [],
    },
  ],
  subgenres: [
    {
      key: "heist",
      name: "Heist",
      description: "",
      parent_genre_key: "action",
    },
  ],
  specifications: [],
  keywords: [],
  action_times: [],
  visual_profile_categories: [],
  actors: [],
  directors: [],
  characters: [],
  shared_universes: [],
});

test("clearing a multi-filter search restores the initial view with sorting and size intact", () => {
  const params = new URLSearchParams(
    "genre=action(50,100)&genre=drama(10,100)&exclude_keyword=space&rating=7,10&humor=1&exact_match=true&page=4&size=24&sort_by=rating&sort_order=asc",
  );
  expect(hasSearchFilters(Object.fromEntries(params))).toBe(true);
  clearFilters(params);
  expect(Object.fromEntries(params)).toEqual({
    size: "24",
    sort_by: "rating",
    sort_order: "asc",
  });
  expect(hasSearchFilters(Object.fromEntries(params))).toBe(false);
  expect(hasSearchFilters({ exclude_keyword: "space" })).toBe(true);
  expect(hasSearchFilters({ exact_match: "true", page: "2" })).toBe(false);
});

test("switching a genre to excluded removes its children without altering similar keys or ranges", () => {
  const params = new URLSearchParams(
    "genre=action(60,100)&genre=live_action(10,80)&subgenre=heist(40,80)&genre=drama(20,80)",
  );
  toggleValue(params, catalog, "genre", "action", true);
  expect(params.getAll("genre")).toEqual([
    "live_action(10,80)",
    "drama(20,80)",
  ]);
  expect(params.has("subgenre")).toBe(false);
  expect(selections(params, catalog).at(-1)).toMatchObject({
    excluded: true,
    name: "Action",
    value: "action",
  });
  toggleValue(params, catalog, "genre", "action");
  expect(params.has("exclude_genre")).toBe(false);
  expect(params.getAll("genre")).toContain("action(10,100)");
  toggleValue(params, catalog, "actor", "actor-key", true);
  expect(params.has("exclude_actor")).toBe(false);
});

test("the global picker searches beyond the preview and applies an exclusion with the user's preferences", async () => {
  const replace = vi.fn();
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = vi.fn();
  onTestFinished(() => {
    if (originalScrollIntoView)
      Element.prototype.scrollIntoView = originalScrollIntoView;
    else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });
  vi.mocked(useRouter).mockReturnValue({
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    push: vi.fn(),
    prefetch: vi.fn(),
    replace,
  });
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams("size=24&sort_order=asc") as ReturnType<
      typeof useSearchParams
    >,
  );
  const keywords = Array.from({ length: 70 }, (_, i) => ({
    key: `word-${i}`,
    name: `Keyword ${i}`,
  }));
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SessionProvider session={null}>
        <SearchConsole catalog={{ ...catalog, keyword: keywords }} />
      </SessionProvider>
    </NextIntlClientProvider>,
  );
  expect(screen.getByText("Filter categories")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: /Search filter values/ }));
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "Keyword 69" },
  });
  fireEvent.click(
    await screen.findByRole("button", { name: "Exclude · Keyword 69" }),
  );
  expect(replace).toHaveBeenCalledWith(
    "/super-search?size=24&sort_order=asc&exclude_keyword=word-69",
    { scroll: false },
  );
});

const movie = (key: string): MoviePreviewOut => ({
  key,
  title: key,
  poster: "",
  release_date: "2024-01-01",
  duration: "108m",
  rating: 7,
  main_genre: "",
});

test("Show more keeps existing movies, deduplicates results and resets on a different query", async () => {
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams("genre=action") as ReturnType<typeof useSearchParams>,
  );
  const first = {
    items: [movie("First"), movie("Second")],
    page: 1,
    size: 2,
    pages: 2,
    total: 4,
  };
  vi.mocked(searchMovies).mockResolvedValue({
    ...first,
    page: 2,
    items: [movie("Second"), movie("Third")],
  });
  const results = (genre: string) => (
    <NextIntlClientProvider locale="en" messages={messages}>
      <SearchProvider catalog={catalog}>
        <SearchResults key={genre} initial={first} params={{ genre }} />
      </SearchProvider>
    </NextIntlClientProvider>
  );
  const { rerender } = render(results("action"));
  fireEvent.click(screen.getByRole("button", { name: "Show 2 more" }));
  await waitFor(() => expect(screen.getAllByRole("link")).toHaveLength(3));
  expect(searchMovies).toHaveBeenCalledWith({ genre: "action", page: "2" });
  expect(screen.queryByText("Show 2 more")).toBeNull();
  rerender(results("drama"));
  expect(screen.queryByText("Third")).toBeNull();
});
