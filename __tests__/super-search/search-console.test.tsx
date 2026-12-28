import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { SearchConsole } from "@/components/super-search/console/search-console";
import messages from "../../messages/en.json";
import { FilterSchema } from "@/types/search-params-schema";
import { hasSearchFilters } from "@/lib/utils";
import {
  rankCategories,
  selections,
  toggleValue,
  clearFilters,
} from "@/components/super-search/console/query";
import { SearchProvider } from "@/components/super-search/console/search-context";
import { SearchResults } from "@/components/super-search/results/search-results";
import type { SuperSearchMovieOut } from "@/orval_api/model";

afterEach(cleanup);

function mockScrollIntoView() {
  const originalScrollIntoView = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = vi.fn();
  onTestFinished(() => {
    if (originalScrollIntoView)
      Element.prototype.scrollIntoView = originalScrollIntoView;
    else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });
}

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
});

test("exclusion-only searches preserve repeated keys and can switch back to inclusion", () => {
  for (const category of [
    "actor",
    "director",
    "character",
    "shared_universe",
    "visual_profile",
  ] as const) {
    const params = new URLSearchParams();
    const field = `exclude_${category}`;
    const key = "name (2020)";
    toggleValue(params, catalog, category, key, true);
    expect(hasSearchFilters(Object.fromEntries(params))).toBe(true);
    expect(FilterSchema.parse(Object.fromEntries(params))).toEqual({
      [field]: [key],
    });
    toggleValue(params, catalog, category, "second", true);
    expect(FilterSchema.parse({ [field]: params.getAll(field) })).toEqual({
      [field]: [key, "second"],
    });
    toggleValue(params, catalog, category, key);
    expect(params.get(category)).toBe(key);
    expect(params.getAll(field)).toEqual(["second"]);
    clearFilters(params);
    expect(params.toString()).toBe("");
  }
});

test("the global picker searches beyond the preview and applies an exclusion with the user's preferences", async () => {
  const replace = vi.fn((url: string) => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams(url.split("?")[1]) as ReturnType<
        typeof useSearchParams
      >,
    );
  });
  mockScrollIntoView();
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
    description: `Details for keyword ${i}`,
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
  expect(await screen.findByText("Details for keyword 69")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Grid" }));
  expect(screen.queryByText("Details for keyword 69")).toBeNull();
  fireEvent.click(
    screen.getByRole("button", { name: "Description for Keyword 69" }),
  );
  expect((await screen.findByRole("tooltip")).textContent).toBe(
    "Details for keyword 69",
  );
  expect(replace).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", { name: "View results" })).toBeNull();
  fireEvent.click(
    await screen.findByRole("button", { name: "Exclude · Keyword 69" }),
  );
  expect(replace).toHaveBeenCalledWith(
    "/super-search?size=24&sort_order=asc&exclude_keyword=word-69",
    { scroll: false },
  );
  expect(
    await screen.findByRole("button", { name: "View results" }),
  ).toBeDefined();
  expect(screen.getByDisplayValue("Keyword 69")).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Exclude · Keyword 69" }));
  expect(replace).toHaveBeenLastCalledWith(
    "/super-search?size=24&sort_order=asc",
    { scroll: false },
  );
  fireEvent.click(screen.getByRole("button", { name: "Include · Keyword 69" }));
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "Keyword 68" },
  });
  fireEvent.click(
    await screen.findByRole("button", { name: "Exclude · Keyword 68" }),
  );
  expect(replace).toHaveBeenLastCalledWith(
    expect.stringContaining(
      "keyword=word-69%2810%2C100%29&exclude_keyword=word-68",
    ),
    { scroll: false },
  );
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(replace).toHaveBeenLastCalledWith(
    "/super-search?size=24&sort_order=asc",
    { scroll: false },
  );
  expect(screen.getByDisplayValue("Keyword 68")).toBeDefined();
  fireEvent.click(await screen.findByRole("button", { name: "Done" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(replace).toHaveBeenCalledTimes(5);
});

const movie = (key: string): SuperSearchMovieOut => ({
  key,
  title: key,
  poster: "",
  release_date: "2024-01-01",
  duration: "108m",
  average_rating: 7.8,
  my_rating: 9,
  main_genre: "",
});

test("changing page size resets the page, preserves repeated filters and updates pagination", () => {
  const replace = vi.fn();
  vi.mocked(useRouter).mockReturnValue({
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    push: vi.fn(),
    prefetch: vi.fn(),
    replace,
  });
  const filters = "exclude_actor=a&exclude_actor=b&sort_order=asc";
  const results = (size: number, pages: number, total: number, page = 1) => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams(`${filters}&size=${size}&page=${page}`) as ReturnType<
        typeof useSearchParams
      >,
    );
    return (
      <NextIntlClientProvider locale="en" messages={messages}>
        <SearchProvider catalog={catalog}>
          <SearchResults
            data={{
              items: [movie(`Result ${size}`)],
              page,
              size,
              pages,
              total,
            }}
          />
        </SearchProvider>
      </NextIntlClientProvider>
    );
  };
  const { rerender } = render(results(12, 3, 30, 2));
  mockScrollIntoView();
  const menu = screen.getByRole("combobox", { name: "Results per page" });
  fireEvent.keyDown(menu, { key: "ArrowDown" });
  fireEvent.click(screen.getByRole("option", { name: "24 per page" }));
  expect(replace).toHaveBeenCalledWith(`/super-search?${filters}&size=24`, {
    scroll: false,
  });
  rerender(results(24, 2, 30));
  expect(screen.queryByText("Result 12")).toBeNull();
  expect(screen.getByText("Result 24")).toBeDefined();
  expect(screen.queryByRole("button", { name: "3" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "2" }));
  expect(replace).toHaveBeenLastCalledWith(
    `/super-search?${filters}&size=24&page=2`,
    { scroll: false },
  );
});

test("comparison renders a full page and sorts selected percentage columns on the server", () => {
  const replace = vi.fn();
  vi.mocked(useRouter).mockReturnValue({
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    push: vi.fn(),
    prefetch: vi.fn(),
    replace,
  });
  mockScrollIntoView();
  onTestFinished(() => {
    localStorage.removeItem("super-search-layout");
  });
  const params = new URLSearchParams(
    "comparison=true&actor=morgan-freeman&genre=action(10,100)&genre=drama(10,100)&exclude_actor=a&rating=1,10&size=12&page=2&sort_by=percentage_match&sort_filter=genre:action&sort_order=desc",
  );
  vi.mocked(useSearchParams).mockReturnValue(
    params as ReturnType<typeof useSearchParams>,
  );
  const items = Array.from({ length: 12 }, (_, i) => ({
    ...movie(`Film ${i}`),
    percentage_match: {
      "genre:action": i ? 80 : 0,
      "genre:drama": i ? 60 : 100,
      "actor:morgan-freeman": i ? null : 100,
    },
  }));
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SearchProvider catalog={catalog}>
        <SearchResults
          data={{ items, page: 2, size: 12, pages: 2, total: 24 }}
        />
      </SearchProvider>
    </NextIntlClientProvider>,
  );
  expect(screen.getAllByRole("link")).toHaveLength(12);
  expect(screen.getByText("0%")).toBeDefined();
  expect(screen.getByText("100%")).toBeDefined();
  expect(screen.getAllByText("—")).toHaveLength(11);
  expect(
    screen.getByRole("img", { name: "Matches morgan-freeman" }),
  ).toBeDefined();
  expect(screen.getAllByRole("columnheader")).toHaveLength(9);
  expect(screen.getAllByText("7.8")).toHaveLength(12);
  expect(screen.getAllByText("9")).toHaveLength(12);
  fireEvent.click(screen.getByRole("button", { name: "Sort by My Rating" }));
  expect(
    new URL(replace.mock.lastCall?.[0], "https://example.com").searchParams.get(
      "sort_by",
    ),
  ).toBe("my_rating");
  fireEvent.click(
    screen.getByRole("button", { name: "Sort by morgan-freeman" }),
  );
  expect(
    new URL(replace.mock.lastCall?.[0], "https://example.com").searchParams.get(
      "sort_filter",
    ),
  ).toBe("actor:morgan-freeman");
  fireEvent.click(screen.getByRole("button", { name: "Sort by Action" }));
  const expected = new URLSearchParams(params);
  expected.delete("page");
  expected.set("sort_order", "asc");
  expect(replace).toHaveBeenCalledWith(`/super-search?${expected}`, {
    scroll: false,
  });
  fireEvent.keyDown(screen.getByRole("combobox", { name: "View" }), {
    key: "ArrowDown",
  });
  fireEvent.click(screen.getByRole("option", { name: "Grid" }));
  const next = new URL(replace.mock.lastCall?.[0], "https://example.com")
    .searchParams;
  expect(next.has("comparison")).toBe(false);
  expect(next.has("sort_filter")).toBe(false);
  expect(next.has("sort_by")).toBe(false);
  expect(next.getAll("genre")).toEqual(params.getAll("genre"));
});

test("heatmap requests comparison data and maps selected filters to five score levels", () => {
  mockScrollIntoView();
  onTestFinished(() => {
    localStorage.removeItem("super-search-layout");
  });
  const replace = vi.fn();
  vi.mocked(useRouter).mockReturnValue({
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    push: vi.fn(),
    prefetch: vi.fn(),
    replace,
  });
  const filters =
    "genre=action(10,100)&genre=drama(10,100)&keyword=space(10,100)&actor=a&exclude_actor=b";
  const items = [
    {
      ...movie("First"),
      percentage_match: {
        "genre:action": 100,
        "genre:drama": 80,
        "keyword:space": 60,
        "actor:a": null,
        "actor:b": 100,
      },
    },
    {
      ...movie("Second"),
      percentage_match: {
        "genre:action": 40,
        "genre:drama": 20,
        "keyword:space": 0,
        "actor:a": 100,
        "actor:b": null,
      },
    },
  ];
  const results = (query: string) => {
    vi.mocked(useSearchParams).mockReturnValue(
      new URLSearchParams(query) as ReturnType<typeof useSearchParams>,
    );
    return (
      <NextIntlClientProvider locale="en" messages={messages}>
        <SearchProvider catalog={catalog}>
          <SearchResults
            data={{ items, page: 1, size: 12, pages: 1, total: 2 }}
          />
        </SearchProvider>
      </NextIntlClientProvider>
    );
  };

  const { rerender } = render(results(filters));
  const selectView = (name: string) => {
    fireEvent.keyDown(screen.getByRole("combobox", { name: "View" }), {
      key: "ArrowDown",
    });
    fireEvent.click(screen.getByRole("option", { name }));
  };
  selectView("Heatmap");
  const query = new URL(replace.mock.lastCall?.[0], "https://example.com")
    .searchParams;
  expect(query.get("comparison")).toBe("true");
  rerender(results(query.toString()));
  expect(screen.getByRole("table", { name: "Heatmap" })).toBeDefined();
  expect(screen.getAllByRole("cell").map((cell) => cell.textContent)).toEqual([
    "5",
    "4",
    "3",
    "—",
    "2",
    "1",
    "—",
    "5",
  ]);
  expect(screen.getByRole("link", { name: "First" }).getAttribute("href")).toBe(
    "/movies/First#movie",
  );
  selectView("Comparison Table");
  expect(screen.getByText("80%")).toBeDefined();
  expect(replace).toHaveBeenCalledTimes(1);
});
