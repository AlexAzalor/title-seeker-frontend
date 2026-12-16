import { formatDate } from "@/lib/utils";
import { MovieMoney } from "@/components/movie/movie-page/movie-money";
import { DirectorsList } from "@/components/movie/movie-page/directors-list";
import { EnergySeparator } from "@/components/my-custom-ui/energy-separator/energy-separator";
import type { Language, MovieOut } from "@/orval_api/model";

type Props = {
  data: MovieOut;
  isOwner?: boolean;
  lang: Language;
  avatarURL: string;
};

const TEXT_LIMIT = 30;

export const MovieInfo = ({ data, lang, avatarURL }: Props) => {
  const filmingLocation =
    data.location.length >= TEXT_LIMIT
      ? data.location.slice(0, TEXT_LIMIT) + "..."
      : data.location;

  return (
    <div className="@container my-3 w-full">
      <div className="grid min-w-0 items-center gap-4 @min-[24rem]:grid-cols-[minmax(0,1.3fr)_1px_minmax(10rem,1fr)]">
        <div className="grid min-w-0 items-center gap-4 self-stretch @min-[40rem]:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
          <MovieMoney
            movieKey={data.key}
            budget={data.budget}
            domesticGross={data.domestic_gross}
            worldwideGross={data.worldwide_gross}
          />

          <div
            aria-hidden="true"
            className="hidden self-stretch @min-[40rem]:block"
          >
            <EnergySeparator orientation="vertical" />
          </div>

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

        <div
          aria-hidden="true"
          className="hidden self-stretch @min-[24rem]:block"
        >
          <EnergySeparator orientation="vertical" />
        </div>

        <DirectorsList avatarURL={avatarURL} directors={data.directors} />
      </div>
    </div>
  );
};
