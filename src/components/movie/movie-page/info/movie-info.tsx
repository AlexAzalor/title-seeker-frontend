import { formatDate } from "@/lib/utils";
import { MovieMoney } from "@/components/movie/movie-page/movie-money";
import type { Language, MovieOut } from "@/orval_api/model";

type Props = {
  data: MovieOut;
  isOwner?: boolean;
  lang: Language;
};

const TEXT_LIMIT = 30;

export const MovieInfo = ({ data, lang }: Props) => {
  const filmingLocation =
    data.location.length >= TEXT_LIMIT
      ? data.location.slice(0, TEXT_LIMIT) + "..."
      : data.location;

  return (
    <div className="my-3 grid w-full grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
      <MovieMoney
        movieKey={data.key}
        budget={data.budget}
        domesticGross={data.domestic_gross}
        worldwideGross={data.worldwide_gross}
      />

      <span
        aria-hidden="true"
        className="ts-divider-vertical ts-line-lit hidden h-16 sm:block"
      />

      <div className="text-center text-base font-medium sm:text-lg">
        <div className="movie-duration">{data.duration}</div>
        {data.release_date ? (
          <div className="movie-release-date">
            {formatDate(data.release_date, lang)}
          </div>
        ) : (
          "no release date"
        )}
        <div title={data.location} className="movie-location">
          {filmingLocation}
        </div>
      </div>
    </div>
  );
};
