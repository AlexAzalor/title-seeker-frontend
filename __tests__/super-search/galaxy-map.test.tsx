import { afterEach, expect, test, vi, onTestFinished } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { useSearchParams } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { SearchConsole } from "@/components/super-search/console/search-console";
import { rankCategories } from "@/components/super-search/console/query";
import {
  layoutGalaxy,
  linksFor,
  projectGalaxy,
} from "@/components/super-search/galaxy-map/layout";
import { config } from "@/components/super-search/galaxy-map/config";
import type { GalaxyMapNode } from "@/orval_api/model";
import messages from "../../messages/en.json";

afterEach(() => {
  cleanup();
});

function sample(size: number): GalaxyMapNode[] {
  return Array.from({ length: size }, (_, i): GalaxyMapNode => {
    const core = i < size / 5;
    const match = core ? 100 : 90 - (i % 8) * 10;
    return {
      key: "movie-" + i,
      title: "Film " + i,
      year: 2001,
      duration: 99,
      average_rating: i % 10,
      visual_average: 4.3,
      poster: null,
      coverage: core || i % 2 ? 2 : 1,
      core,
      filter_match: match,
      score: match * 0.9 + (i % 10),
      matches:
        core || i % 2
          ? { "genre:action": match, "genre:drama": match }
          : { "genre:action": match },
    };
  });
}

test.each([12, 100, 250, 512])(
  "clusters represent all %i movies once and collapse only lower ranks",
  (count) => {
    const movies = sample(count);
    for (const compact of [true, false]) {
      const map = layoutGalaxy(movies, undefined, [], compact);
      expect(map).toEqual(
        layoutGalaxy(movies.slice().reverse(), undefined, [], compact),
      );
      expect(map.coreCount).toBe(movies.filter((m) => m.core).length);
      const shown = map.stars.map((s) => s.movie);
      const grouped = map.bubbles.flatMap((b) => b.movies);
      expect(grouped.length).toBeGreaterThan(0);
      expect([...shown, ...grouped].map((m) => m.key).sort()).toEqual(
        movies.map((m) => m.key).sort(),
      );
      expect(Math.min(...shown.map((m) => m.coverage))).toBeGreaterThanOrEqual(
        Math.max(...grouped.map((m) => m.coverage)),
      );
      const size = compact
        ? { width: 320, height: 440 }
        : { width: 1080, height: 560 };
      const { visible, bubbles, scale } = projectGalaxy(map, size, {
        x: 0,
        y: 0,
        zoom: 1,
      });
      expect(visible.size).toBe(shown.length);
      const disks = [
        ...visible.values(),
        ...bubbles.map((b) => ({ ...b, radius: b.diameter / 2 })),
      ];
      for (const [i, disk] of disks.entries()) {
        expect(disk.x).toBeGreaterThanOrEqual(disk.radius);
        expect(disk.y).toBeGreaterThanOrEqual(disk.radius);
        expect(disk.x + disk.radius).toBeLessThanOrEqual(size.width);
        expect(disk.y + disk.radius).toBeLessThanOrEqual(size.height);
        for (const other of disks.slice(i + 1))
          expect(
            Math.hypot(other.x - disk.x, other.y - disk.y),
          ).toBeGreaterThanOrEqual(
            disk.radius +
              other.radius +
              ("movie" in disk && "movie" in other ? config.gap * scale : 0),
          );
      }
    }
  },
);

test("the overall score determines size within each role, regardless of poster position", () => {
  const movies = sample(100).map((movie, i) => ({
    ...movie,
    score: 100 - i,
    average_rating: 7,
  }));
  for (const compact of [false, true]) {
    const { stars } = layoutGalaxy(movies, undefined, [], compact);
    for (const hub of [true, false]) {
      const peers = stars.filter((star) => star.hub === hub);
      for (const [i, star] of peers.entries()) {
        if (i > 0) expect(star.diameter).toBeLessThan(peers[i - 1].diameter);
      }
    }
  }
});

test("single-filter connections span every poster and use the mutual filter color", () => {
  const movies = sample(27).map((m) => ({
    ...m,
    matches: { "genre:action": 95 },
  }));
  const map = layoutGalaxy(movies);
  const reached = new Set([map.stars[0].movie.key]);
  for (let i = 0; i < map.stars.length; i++) {
    for (const link of map.links) {
      if (reached.has(link.source)) reached.add(link.target);
      if (reached.has(link.target)) reached.add(link.source);
    }
  }
  expect(reached.size).toBe(map.stars.length);
  expect(
    map.links.every(
      (l) =>
        l.filter === "genre:action" &&
        l.color === map.colors.get("genre:action"),
    ),
  ).toBe(true);
  expect(map.bubbles.reduce((n, b) => n + b.movies.length, 0)).toBe(8);
});

test("the strongest shared filter sets the line color and unrelated groups use a neutral bridge", () => {
  const films = sample(3);
  films[2].matches = { "genre:action": 95, "genre:drama": 90 };
  films[1].matches = { "genre:action": 5, "genre:drama": 98 };
  films[0].matches = { "genre:action": 90, "genre:drama": 20 };
  const map = layoutGalaxy(films);
  expect(map.links.map((l) => l.filter)).toEqual([
    "genre:drama",
    "genre:action",
  ]);
  expect(map.links[0].color).not.toBe(map.links[1].color);
  films[0].matches = {};
  expect(layoutGalaxy(films).links[1].color).toBe(config.bridge);
});

test("Explore Similar reaches outside any initial neighborhood and preserves the entire map", () => {
  const movies = sample(512);
  const edges = movies
    .slice(1)
    .reverse()
    .map((m, i) => ({
      source: "movie-0",
      target: m.key,
      similarity: 90 - i / 10,
    }));
  const map = layoutGalaxy(movies, "movie-0", edges);
  const { stars } = map;
  expect(stars.length + map.bubbles.flatMap((b) => b.movies).length).toBe(512);
  expect(stars[0]).toMatchObject({ x: 0, y: 0 });
  expect(stars[1].movie.key).toBe("movie-511");
  const highlighted = linksFor(map, edges, "movie-0");
  expect(highlighted.slice(0, map.links.length)).toEqual(map.links);
  expect(highlighted.length).toBeGreaterThan(map.links.length);
  expect(highlighted.length).toBeLessThanOrEqual(
    map.links.length + config.connections.strongest,
  );
  const hidden = map.bubbles[0].movies[0];
  expect(layoutGalaxy(movies, hidden.key).stars[0].movie.key).toBe(hidden.key);
});

function openMap(search: string) {
  vi.mocked(useSearchParams).mockReturnValue(
    new URLSearchParams(search) as ReturnType<typeof useSearchParams>,
  );
  const catalog = rankCategories({
    genres: [
      {
        key: "action",
        name: "Action",
        description: "",
        movie_count: 150,
        subgenres: [],
      },
    ],
    subgenres: [],
    specifications: [],
    keywords: [],
    action_times: [],
    visual_profile_categories: [],
    actors: [],
    directors: [],
    characters: [],
    shared_universes: [],
  });
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SessionProvider session={null}>
        <SearchConsole catalog={catalog}>
          <section>Normal results</section>
        </SearchConsole>
      </SessionProvider>
    </NextIntlClientProvider>,
  );
  fireEvent.click(
    screen.getByRole("button", { name: messages.SuperSearch.galaxyMap }),
  );
}

test("empty mode skips requests and the legend remains available", async () => {
  const request = vi.spyOn(globalThis, "fetch");
  onTestFinished(() => request.mockRestore());
  openMap("");
  expect(screen.getByText(messages.SuperSearch.emptyGalaxy)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Legend" }));
  expect(await screen.findByRole("dialog")).toBeDefined();
  await new Promise((resolve) => setTimeout(resolve, config.filterDelay + 20));
  expect(request).not.toHaveBeenCalled();
});

test("local filters omit search constraints, distinguish no results and restore the original search", async () => {
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(Response.json({ nodes: [], edges: [] }));
  onTestFinished(() => request.mockRestore());
  openMap(
    "genre=action(40,90)&actor=guest&exact_match=true&rating=7,10&size=96&page=3",
  );
  expect(await screen.findByText(messages.SuperSearch.notFound)).toBeDefined();
  expect(JSON.parse(String(request.mock.calls[0][1]?.body))).toEqual({
    filters: [
      {
        kind: "genre",
        key: "action",
        minimum: 40,
        maximum: 90,
        excluded: false,
      },
    ],
    rating: [7, 10],
  });
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(screen.getByText(messages.SuperSearch.emptyGalaxy)).toBeDefined();
  fireEvent.click(
    screen.getByRole("button", { name: messages.SuperSearch.exitGalaxy }),
  );
  expect(screen.getByText("Normal results")).toBeDefined();
  expect(screen.getByRole("button", { name: /Remove Action/ })).toBeDefined();
  expect(request).toHaveBeenCalledTimes(1);
});

test("clearing filters cancels in-flight data, and exploration can be reset", async () => {
  const context = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(null);
  onTestFinished(() => context.mockRestore());
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ nodes: sample(12), edges: [] }))
    .mockResolvedValueOnce(
      Response.json([{ source: "movie-2", target: "movie-1", similarity: 80 }]),
    )
    .mockImplementation(() => new Promise(() => {}));
  onTestFinished(() => request.mockRestore());
  openMap("genre=action(10,100)&rating=6,10");
  const map = await screen.findByRole("region", {
    name: messages.SuperSearch.galaxyMap,
  });
  fireEvent.keyDown(map, { key: "Enter" });
  expect(screen.getByText("Overall score")).toBeDefined();
  expect(screen.getByText("92 / 100")).toBeDefined();
  expect(
    screen.getByRole("link", { name: "Movie Details" }).getAttribute("href"),
  ).toBe("/movies/movie-2#movie");
  fireEvent.click(screen.getByRole("button", { name: "Explore Similar" }));
  fireEvent.click(await screen.findByRole("button", { name: "Reset Focus" }));
  expect(screen.getByRole("button", { name: /Explore Core/ })).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: /Remove Action/ }));
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(request.mock.calls[2][1]?.signal?.aborted).toBe(true);
  expect(screen.getByText(messages.SuperSearch.emptyGalaxy)).toBeDefined();
});
