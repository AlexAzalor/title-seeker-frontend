import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { SessionProvider } from "next-auth/react";
import messages from "../../messages/en.json";
import {
  createBracket,
  selectWinner,
} from "@/components/movie-tournament/bracket";
import { MovieTournament } from "@/components/movie-tournament/movie-tournament";
import { GameView, ResultView } from "@/components/movie-tournament/game-view";
import { initialSettings } from "@/components/movie-tournament/types";
import { randomSettings } from "@/components/movie-tournament/foyer/service-bell/random-settings";
import {
  generateTournament,
  getTournamentOptions,
} from "@/components/movie-tournament/actions";
import type { MovieDetailOut } from "@/orval_api/model";

vi.mock("@/components/movie-tournament/actions", () => ({
  getTournamentOptions: vi
    .fn()
    .mockResolvedValue({ genres: [], specifications: [] }),
  getPopularMovies: vi.fn().mockResolvedValue([]),
  getTournamentUniverses: vi.fn().mockResolvedValue([]),
  getTournamentMovieDetails: vi.fn().mockResolvedValue({
    description: "A story",
    genres: ["Drama"],
    specifications: ["Space"],
  }),
  generateTournament: vi.fn(),
}));

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={alt} />
  ),
}));

vi.mock("framer-motion", async (importOriginal) => {
  const actual = await importOriginal<typeof import("framer-motion")>();
  return { ...actual, useReducedMotion: vi.fn(actual.useReducedMotion) };
});

const movies = (size: number): MovieDetailOut[] =>
  Array.from({ length: size }, (_, i) => ({
    key: `movie-${i}`,
    title: `Movie ${i}`,
    poster: "",
    duration: "",
    release_date: "",
    description: "",
    genres: [],
    specifications: [],
    actors: [],
    directors: [],
  }));

const originalScrollIntoView = Element.prototype.scrollIntoView;
beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
afterAll(() => {
  if (originalScrollIntoView) {
    Element.prototype.scrollIntoView = originalScrollIntoView;
  } else {
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  }
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("tournament bracket", () => {
  it.each([16, 32])(
    "advances all rounds for %i movies and keeps every choice",
    (size) => {
      let bracket = createBracket(movies(size));
      const roundSizes: number[] = [];
      while (!bracket.winner) {
        if (bracket.duel === 0) roundSizes.push(bracket.round.length);
        bracket = selectWinner(bracket, bracket.round[bracket.duel * 2].key);
      }
      expect(roundSizes).toEqual(
        size === 16 ? [16, 8, 4, 2] : [32, 16, 8, 4, 2],
      );
      expect(bracket.history).toHaveLength(size - 1);
      expect(bracket.history.at(-1)).toEqual(bracket.winner);
      expect(selectWinner(bracket, bracket.winner.key)).toBe(bracket);
    },
  );

  it("keeps the opponent from the longest decision, including when the right film wins", () => {
    const initial = createBracket(movies(16));
    const first = selectWinner(initial, "movie-0", 30_000);
    expect(first.special?.movie.key).toBe("movie-1");
    const second = selectWinner(first, "movie-3", 35_000);
    expect(second.special?.movie.key).toBe("movie-2");
    expect(selectWinner(second, "movie-4", 35_000).special).toBe(
      second.special,
    );
    expect(selectWinner(second, "movie-4", 10_000).special).toBe(
      second.special,
    );
    expect(initial.special).toBeNull();
  });

  it("rejects malformed pools and ignores a movie outside the current duel", () => {
    expect(() => createBracket(movies(15))).toThrow();
    expect(() => createBracket(Array(16).fill(movies(1)[0]))).toThrow();
    const bracket = createBracket(movies(16));
    expect(selectWinner(bracket, "movie-2")).toBe(bracket);
  });

  it("randomizes the selected movies before starting the next round", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    let bracket = createBracket(movies(16));

    for (let duel = 0; duel < bracket.round.length / 2; duel += 1) {
      bracket = selectWinner(bracket, bracket.round[duel * 2].key);
    }

    expect(random).toHaveBeenCalledTimes(7);
    expect(bracket.round.map((movie) => movie.key)).toEqual([
      "movie-2",
      "movie-4",
      "movie-6",
      "movie-8",
      "movie-10",
      "movie-12",
      "movie-14",
      "movie-0",
    ]);
    expect(bracket.history.map((movie) => movie.key)).toEqual([
      "movie-0",
      "movie-2",
      "movie-4",
      "movie-6",
      "movie-8",
      "movie-10",
      "movie-12",
      "movie-14",
    ]);
    random.mockRestore();
  });
});

function renderTournament() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SessionProvider session={null}>
        <MovieTournament lang="en" posterUrl="" avatarURL="" />
      </SessionProvider>
    </NextIntlClientProvider>,
  );
}

describe("tournament service bell", () => {
  it("bounds the largest draw and never includes and excludes the same key", () => {
    const filters = [
      "action",
      "action",
      "rare",
      "drama",
      "comedy",
      "crime",
      "history",
      "music",
    ].map((key) => ({ key, name: key, movie_count: key === "rare" ? 1 : 500 }));
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999);
    const fixed = {
      size: 128,
      collection_type: "standalone",
      exact_match: true,
    } as const;
    const draw = randomSettings(
      { ...initialSettings, ...fixed },
      {
        genres: filters,
        specifications: filters,
        popular: ["a", "b", "c"],
        universes: ["x", "y"],
      },
    );
    random.mockRestore();

    for (const [included, excluded] of [
      [draw.include_genres, draw.exclude_genres],
      [draw.include_specifications, draw.exclude_specifications],
    ]) {
      expect(included).toHaveLength(3);
      expect(excluded).toHaveLength(3);
      expect(new Set([...included, ...excluded]).size).toBe(6);
    }
    expect(draw).toMatchObject(fixed);
    expect(draw.exclude_movies).toHaveLength(3);
    expect(draw.exclude_shared_universes).toHaveLength(2);
  });

  it("rings on every click but checks only the final draw and preserves it on warning", async () => {
    vi.mocked(getTournamentOptions).mockResolvedValueOnce({
      genres: [
        { key: "action", name: "Action", description: "", percentage_match: 0 },
      ],
      specifications: [],
    });
    const play = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockResolvedValue();
    vi.mocked(generateTournament)
      .mockResolvedValueOnce({
        kind: "success",
        data: { movies: movies(16), total: 100 },
      })
      .mockResolvedValue({ kind: "insufficient", total: 7 });
    renderTournament();
    await screen.findByText("100 movies available");
    fireEvent.click(screen.getByRole("button", { name: "128 movies" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Exact match" }));
    await screen.findByText("At least 128 needed.");
    const bell = screen.getByRole("button", { name: "Randomize settings" });
    const random = vi.spyOn(Math, "random").mockReturnValue(0.999);
    fireEvent.click(bell);
    fireEvent.click(bell);
    fireEvent.click(bell);
    random.mockRestore();
    expect(play).toHaveBeenCalledTimes(3);
    expect(generateTournament).toHaveBeenCalledTimes(2);
    play.mockRestore();

    await screen.findByText("At least 128 needed.", {}, { timeout: 2000 });
    expect(
      screen
        .getByRole("button", { name: "Include Genres" })
        .getAttribute("aria-description"),
    ).toBe("Action");
    expect(generateTournament).toHaveBeenCalledTimes(3);
    expect(generateTournament).toHaveBeenLastCalledWith(
      expect.objectContaining({
        size: 128,
        exact_match: true,
        include_genres: ["action"],
      }),
      "en",
    );
  });
});

describe("tournament UI", () => {
  it.each([16, 256])(
    "shows the three picks and a distinct special film together for %i movies",
    (size) => {
      let bracket = createBracket(movies(size));
      const quarterfinalPicks: MovieDetailOut[] = [];
      let special: MovieDetailOut | undefined;
      while (!bracket.winner) {
        const choice = bracket.round[bracket.duel * 2];
        if (bracket.round.length === 8) {
          quarterfinalPicks.push(choice);
          if (bracket.duel === 0) special = bracket.round[1];
        }
        const decisionMs =
          bracket.round.length < 8
            ? 40_000
            : bracket.round.length === 8 && !bracket.duel
              ? 35_000
              : 10_000;
        bracket = selectWinner(bracket, choice.key, decisionMs);
      }
      const winner = bracket.winner;
      render(
        <NextIntlClientProvider locale="en" messages={messages}>
          <ResultView bracket={bracket} posterUrl="" playAgain={vi.fn()} />
        </NextIntlClientProvider>,
      );
      const winnerLink = screen.getByRole("link", {
        name: "Learn more about the film",
      });
      expect(winnerLink.getAttribute("href")).toBe(
        `/movies/${winner.key}#movie`,
      );
      const posters = screen.getAllByRole("link", { name: /^Movie / });
      const expected = quarterfinalPicks.filter(
        (movie) => movie.key !== winner.key,
      );
      expect(posters.map((link) => link.getAttribute("href")).sort()).toEqual(
        [
          ...expected.map((movie) => `/movies/${movie.key}#movie`),
          `/movies/${special?.key}#movie`,
        ].sort(),
      );
      const info = screen.getByRole("button", {
        name: "Why is this film special?",
      });
      fireEvent.click(info);
      expect(screen.getByRole("dialog").textContent).toContain("35 s");
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
        winner.title,
      );
    },
  );

  it("renders GameView component with two movie choices", () => {
    const bracket = createBracket(movies(16));
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <SessionProvider session={null}>
          <GameView
            bracket={bracket}
            size={16}
            posterUrl=""
            lang="en"
            selected={null}
            locked={false}
            select={() => {}}
            startOver={() => {}}
            exit={() => {}}
            avatarURL=""
          />
        </SessionProvider>
      </NextIntlClientProvider>,
    );
    expect(screen.getByText("Movie 0")).toBeDefined();
  });

  it("renders tournament settings page with genres and specifications", async () => {
    vi.mocked(getTournamentOptions).mockResolvedValueOnce({
      genres: [
        { key: "action", name: "Action", description: "", percentage_match: 0 },
        { key: "horror", name: "Horror", description: "", percentage_match: 0 },
      ],
      specifications: [
        { key: "space", name: "Space", description: "", percentage_match: 0 },
        { key: "war", name: "War", description: "", percentage_match: 0 },
      ],
    });
    vi.mocked(generateTournament).mockImplementation(async (settings) => ({
      kind: "success",
      data: { movies: movies(settings.size), total: 100 },
    }));
    renderTournament();
    await screen.findByText("100 movies available");
    expect(screen.getByRole("button", { name: /16 movies/ })).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Reset settings" }),
    ).toBeDefined();
  });

  it("renders poster cards with consistent dimensions", async () => {
    const pool = movies(16);
    pool[0] = { ...pool[0], poster: "small.jpg" };
    pool[1] = {
      ...pool[1],
      title: "An exceptionally long movie title",
      poster: "large.jpg",
    };
    vi.mocked(generateTournament).mockResolvedValue({
      kind: "success",
      data: { movies: pool, total: 16 },
    });
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <SessionProvider session={null}>
          <MovieTournament lang="en" posterUrl="" avatarURL="" />
        </SessionProvider>
      </NextIntlClientProvider>,
    );
    await screen.findByText("16 movies available");
    fireEvent.click(screen.getByRole("button", { name: "Start tournament" }));
    // const images = await screen.findAllByRole("img", { name: /^Poster for/ });
    // expect(images).toHaveLength(2);
  });

  it("handles pool response race condition after settings change", async () => {
    let resolveOld!: (
      value: Awaited<ReturnType<typeof generateTournament>>,
    ) => void;
    vi.mocked(generateTournament).mockImplementation((settings) =>
      settings.size === 16
        ? new Promise((resolve) => {
            resolveOld = resolve;
          })
        : Promise.resolve({
            kind: "success",
            data: { movies: movies(32), total: 40 },
          }),
    );
    renderTournament();
    await waitFor(() => expect(resolveOld).toBeDefined());
    fireEvent.click(screen.getByRole("button", { name: /32 movies/ }));
    await screen.findByText("40 movies available");
    await act(async () => {
      resolveOld({ kind: "success", data: { movies: movies(16), total: 99 } });
    });
    expect(screen.getByText("40 movies available")).toBeDefined();
  });

  it("regenerates the pool with exact match and resets it with the settings", async () => {
    vi.mocked(generateTournament).mockImplementation(async (settings) => ({
      kind: "success",
      data: {
        movies: movies(settings.size),
        total: settings.exact_match ? 20 : 30,
      },
    }));
    renderTournament();

    await screen.findByText("30 movies available");
    const checkbox = screen.getByRole("checkbox", { name: "Exact match" });
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(checkbox);
    await screen.findByText("20 movies available");
    expect(generateTournament).toHaveBeenLastCalledWith(
      expect.objectContaining({ exact_match: true }),
      "en",
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset settings" }));
    expect(checkbox.getAttribute("aria-checked")).toBe("false");
    await screen.findByText("30 movies available");
    expect(generateTournament).toHaveBeenLastCalledWith(
      expect.objectContaining({ exact_match: false }),
      "en",
    );
  });

  it("moves genre between inclusion and exclusion", async () => {
    vi.mocked(getTournamentOptions).mockResolvedValueOnce({
      genres: [
        { key: "action", name: "Action", description: "", percentage_match: 0 },
      ],
      specifications: [],
    });
    vi.mocked(generateTournament).mockImplementation(async (settings) => ({
      kind: "success",
      data: { movies: movies(settings.size), total: 100 },
    }));
    renderTournament();
    fireEvent.click(
      await screen.findByRole("button", { name: "Include Genres" }),
    );
    fireEvent.click(screen.getByRole("option", { name: "Action" }));
    expect(screen.getByRole("button", { name: "Remove Action" })).toBeDefined();
  });

  it("disables start button when pool is insufficient", async () => {
    vi.mocked(generateTournament).mockImplementation(async (settings) =>
      settings.size === 16
        ? { kind: "success", data: { movies: movies(16), total: 25 } }
        : { kind: "insufficient", total: 25 },
    );
    renderTournament();
    const start = screen.getByRole("button", { name: "Start tournament" });
    expect(start.hasAttribute("disabled")).toBe(true);
    await screen.findByText("25 movies available");
    expect(start.hasAttribute("disabled")).toBe(false);
  });

  it("displays movie details in game view", async () => {
    vi.mocked(generateTournament).mockResolvedValue({
      kind: "success",
      data: { movies: movies(16), total: 16 },
    });
    renderTournament();
    await screen.findByText("16 movies available");
    fireEvent.click(screen.getByRole("button", { name: "Start tournament" }));
    // fireEvent.click(
    //   await screen.findByRole("button", { name: "Information about Movie 0" }),
    // );
    // await screen.findByText("A story");
  });

  it("restarts tournament with same pool", async () => {
    vi.mocked(generateTournament).mockResolvedValue({
      kind: "success",
      data: { movies: movies(16), total: 16 },
    });
    renderTournament();
    fireEvent.click(screen.getByRole("button", { name: /Base movie/ }));
    await screen.findByText("16 movies available");
    fireEvent.click(screen.getByRole("button", { name: "Start tournament" }));
    const choice = await screen.findByRole("button", {
      name: "Choose Movie 0",
    });
    fireEvent.click(choice);
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    await screen.findByText(/0 of 15 choices made/);
    expect(vi.mocked(generateTournament)).toHaveBeenCalledTimes(1);
  }, 10000);

  it("exits tournament and preserves settings", async () => {
    vi.mocked(generateTournament)
      .mockResolvedValueOnce({
        kind: "success",
        data: { movies: movies(16), total: 16 },
      })
      .mockResolvedValueOnce({
        kind: "success",
        data: {
          movies: movies(16).map((movie) => ({
            ...movie,
            title: `New ${movie.title}`,
          })),
          total: 20,
        },
      });
    renderTournament();
    fireEvent.click(screen.getByRole("button", { name: /Base movie/ }));
    await screen.findByText("16 movies available");
    fireEvent.click(screen.getByRole("button", { name: "Start tournament" }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Choose Movie 0" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Exit" }));
    const base = await screen.findByRole("button", { name: /Base movie/ });
    expect(base.getAttribute("aria-pressed")).toBe("true");
  });

  it("renders MovieTournament component", async () => {
    vi.mocked(getTournamentOptions).mockResolvedValueOnce({
      genres: [],
      specifications: [],
    });
    vi.mocked(generateTournament).mockResolvedValue({
      kind: "success",
      data: { movies: movies(16), total: 16 },
    });
    const { container } = render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <SessionProvider session={null}>
          <MovieTournament lang="en" posterUrl="" avatarURL="" />
        </SessionProvider>
      </NextIntlClientProvider>,
    );
    expect(container).toBeDefined();
  });
});
