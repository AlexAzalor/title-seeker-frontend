import { expect, test, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { FilterEnum, Language, type MovieOut } from "@/orval_api/model";

import { MovieFormWizard } from "@/components/movie/add-movie/movie-form-wizard";
import { QuicklyAddNewMovie } from "@/components/movie/quick-add-new-movie";
import { GenresList } from "@/components/movie/movie-page/genres-list";
import { MovieCrew } from "@/components/movie/movie-page/movie-crew";
import { MovieInfo } from "@/components/movie/movie-page/info/movie-info";
import { DirectorsList } from "@/components/movie/movie-page/directors-list";
import { MovieFilterList } from "@/components/movie/movie-page/movie-filter-list";
import { MovieFiltersdata } from "@/components/movie/movie-page/components/movie-filters-data";
import { RelatedSimilarMovieList } from "@/components/movie/movie-page/related-similar-list";
import { MoviesCarousel } from "@/components/movie/movie-carousel";
import { ProjectProviders } from "../page.test";
import { FilterEditForm } from "@/components/movie/movie-page/filter-edit-form";
import { GenreEditForm } from "@/components/movie/movie-page/genre-edit-form";

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={alt} />
  ),
}));

test("Should render Movie Form", async () => {
  render(
    <MovieFormWizard
      visualProfileCategories={[]}
      actors={[]}
      directors={[]}
      genres={[]}
      specifications={[]}
      keywords={[]}
      actionTimes={[]}
      shared_universes={[]}
      base_movies={[]}
      characters={[]}
    />,
    { wrapper: ProjectProviders },
  );

  expect(screen.getByLabelText("movie-form-wizard")).toBeDefined();
  expect(screen.getByText("Next step")).toBeDefined();
  expect(screen.getByText("Clear form")).toBeDefined();
});

test("Should render QuicklyAddNewMovie", () => {
  render(<QuicklyAddNewMovie />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByLabelText("quick-add-new-movie")).toBeDefined();
});

test("Should render GenresList", () => {
  render(<GenresList movieKey="test-key" genres={[]} isOwner={true} />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByLabelText("genres-list")).toBeDefined();
});

test.each([
  [4, undefined, true],
  [3, 1, true],
  [2, 2, true],
  [2, 1, true],
  [3, 2, false],
])(
  "Genre layout for %i genres and %s subgenres",
  (genreCount, subgenreCount, sameRow) => {
    const makeFilters = (count: number, prefix: string) =>
      Array.from({ length: count }, (_, index) => ({
        key: `${prefix}-${index}`,
        name: `${prefix} ${index}`,
        description: "",
        percentage_match: 75,
      }));
    const { container } = render(
      <GenresList
        movieKey="movie-key"
        genres={makeFilters(genreCount, "genre")}
        subgenres={
          subgenreCount === undefined
            ? undefined
            : makeFilters(subgenreCount, "subgenre")
        }
        isOwner={false}
      />,
      { wrapper: ProjectProviders },
    );

    expect(
      within(container)
        .getByLabelText("genres-list")
        .getAttribute("data-layout"),
    ).toBe(sameRow ? "four-filters" : null);
    expect(within(container).queryAllByRole("progressbar")).toHaveLength(
      genreCount + (subgenreCount ?? 0),
    );
  },
);

test("Should render MovieFilterList", () => {
  render(
    <MovieFilterList
      movieKey="movie-key"
      action_times={[]}
      keywords={[]}
      specifications={[]}
      isOwner={true}
    />,
    {
      wrapper: ProjectProviders,
    },
  );

  expect(screen.getByLabelText("movie-filter-list")).toBeDefined();
});

test.each([
  [0, 0, true],
  [2, 1, true],
  [2, 2, true],
  [4, 0, true],
  [3, 2, false],
])(
  "Filter layout for %i keywords and %i action times",
  (keywordCount, actionTimeCount, sameRow) => {
    const makeFilters = (count: number, prefix: string) =>
      Array.from({ length: count }, (_, index) => ({
        key: `${prefix}-${index}`,
        name: `${prefix} ${index}`,
        description: "",
        percentage_match: 75,
      }));
    const { container } = render(
      <MovieFilterList
        movieKey="movie-key"
        specifications={makeFilters(5, "specification")}
        keywords={makeFilters(keywordCount, "keyword")}
        action_times={makeFilters(actionTimeCount, "action-time")}
        isOwner={false}
      />,
      { wrapper: ProjectProviders },
    );

    expect(
      within(container)
        .getByLabelText("movie-filter-list")
        .getAttribute("data-layout"),
    ).toBe(sameRow ? "four-filters" : null);
    expect(within(container).queryAllByRole("progressbar")).toHaveLength(
      5 + keywordCount + actionTimeCount,
    );
  },
);

test.each([
  [0, "comfortable"],
  [1, "comfortable"],
  [8, "comfortable"],
  [9, "compact"],
  [15, "compact"],
  [16, "dense"],
])("Filter block uses %s filters to select %s density", (count, density) => {
  const filters = Array.from({ length: count }, (_, index) => ({
    key: `filter-${index}`,
    name: `Filter ${index} with a long descriptive name`,
    description: "Filter description",
    percentage_match: 75,
  }));
  const { container } = render(
    <MovieFiltersdata
      movieKey="movie-key"
      genres={filters.filter((_, index) => index % 5 === 0)}
      subgenres={
        count === 0 ? undefined : filters.filter((_, index) => index % 5 === 1)
      }
      specifications={filters.filter((_, index) => index % 5 === 2)}
      keywords={filters.filter((_, index) => index % 5 === 3)}
      actionTimes={filters.filter((_, index) => index % 5 === 4)}
      isOwner={false}
    />,
    { wrapper: ProjectProviders },
  );

  expect(
    container.querySelector(".ts-filter-block")?.getAttribute("data-density"),
  ).toBe(density);
  expect(within(container).queryAllByRole("progressbar")).toHaveLength(count);
  if (count > 0) {
    expect(within(container).getByTitle(filters[0].name)).toBeDefined();
    expect(
      within(container)
        .getByRole("progressbar", { name: filters[0].name })
        .getAttribute("aria-valuenow"),
    ).toBe("75");
  }
});

test("Should render MovieCrew", () => {
  render(<MovieCrew actors={[]} avatarURL="test" />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByLabelText("movie-crew")).toBeDefined();
  expect(screen.queryByRole("heading", { name: "Directors" })).toBeNull();
});

test("Should render directors alongside movie info", () => {
  const data = {
    key: "test-key",
    budget: "$100",
    duration: "120 min",
    release_date: "2020-01-01",
    location: "London",
    directors: [
      {
        key: "director-key",
        full_name: "Director Name",
        avatar_url: "director.webp",
        age: 50,
        born: "1970-01-01",
        born_location: "London",
      },
    ],
  } as MovieOut;

  render(<MovieInfo data={data} lang={Language.en} avatarURL="/avatars" />, {
    wrapper: ProjectProviders,
  });

  expect(screen.getByText("120 min")).toBeDefined();
  expect(screen.getByRole("heading", { name: "Directors" })).toBeDefined();
  expect(
    screen.getByRole("link", { name: /Director Name/ }).getAttribute("href"),
  ).toBe("/super-search?director=director-key");
});

test.each([3, 6])("Should display all %i directors without a carousel", (count) => {
  const directors = Array.from({ length: count }, (_, index) => ({
    key: `director-${index}`,
    full_name: `Director ${index}`,
    avatar_url: "director.webp",
    age: 50,
    born: "1970-01-01",
    born_location: "London",
  }));

  const { container } = render(
    <DirectorsList directors={directors} avatarURL="/avatars" />,
    { wrapper: ProjectProviders },
  );

  for (const director of directors) {
    expect(
      within(container).getByRole("link", { name: new RegExp(director.full_name) })
        .getAttribute("href"),
    ).toBe(`/super-search?director=${director.key}`);
  }
  expect(container.querySelector('[aria-roledescription="carousel"]')).toBeNull();
});

test("Should render RelatedSimilarList", () => {
  render(
    <RelatedSimilarMovieList
      currentMovieKey="test"
      movies={[]}
      posterUrl="test"
      type="related"
    />,
    {
      wrapper: ProjectProviders,
    },
  );

  expect(screen.getByLabelText("related-similar-list")).toBeDefined();
});

test.each([
  [5, false],
  [6, true],
])("Sidebar similar movies with %i items uses carousel: %s", (count, hasCarousel) => {
  const { container } = render(
    <RelatedSimilarMovieList
      currentMovieKey="current"
      movies={Array.from({ length: count }, (_, i) => ({
        key: `movie-${i}`,
        title: `Movie ${i}`,
        poster: "test",
      }))}
      posterUrl="test"
      type="similar"
    />,
    { wrapper: ProjectProviders },
  );

  const list = container.querySelector('[aria-label="related-similar-list"]');
  expect(list?.getAttribute("aria-roledescription") === "carousel").toBe(
    hasCarousel,
  );
  expect(list?.querySelectorAll("a")).toHaveLength(count);
});

test.each([
  [6, false],
  [7, true],
])("Related movies with %i items uses carousel: %s", (count, hasCarousel) => {
  const { container } = render(
    <RelatedSimilarMovieList
      currentMovieKey="movie-0"
      movies={Array.from({ length: count }, (_, i) => ({
        key: `movie-${i}`,
        title: `Movie ${i}`,
        poster: "test",
        relation_type: "sequel" as const,
      }))}
      posterUrl="test"
      type="related"
    />,
    { wrapper: ProjectProviders },
  );

  const list = within(container).getByLabelText("related-similar-list");
  expect(list.getAttribute("aria-roledescription") === "carousel").toBe(
    hasCarousel,
  );
  expect(list.querySelectorAll("a")).toHaveLength(count);
  expect(within(list).getAllByText("sequel")).toHaveLength(count);
});

test("Should render MoviesCarousel", () => {
  render(
    <MoviesCarousel
      name="test"
      avatarURL="test"
      movies={[]}
      posterURL="test"
    />,
    {
      wrapper: ProjectProviders,
    },
  );

  expect(screen.getByLabelText("movies-carousel")).toBeDefined();
});

test("Should render FilterEditForm", () => {
  render(
    <FilterEditForm
      movieKey="movie-key"
      filterItems={[
        {
          key: "test-key",
          name: "test-name",
          percentage_match: 50,
          description: "test-description",
          movie_count: 10,
        },
      ]}
      selectedFilterItems={[]}
      filterType={FilterEnum.specification}
    />,
    {
      wrapper: ProjectProviders,
    },
  );

  expect(screen.getByText("Add new filter")).toBeDefined();
});
test("Should render GenreEditForm", () => {
  render(
    <GenreEditForm
      movieKey="movie-key"
      allGenres={[]}
      selectedGenres={[]}
      selectedSubgenres={[]}
    />,
    {
      wrapper: ProjectProviders,
    },
  );

  expect(screen.getByText("Select Genres")).toBeDefined();
});
