import type { MovieOut } from "@/orval_api/model";
import { MovieDescription } from "@/components/my-custom-ui/expandable-text";
import { MovieCrew } from "@/components/movie/movie-page/movie-crew";
import { useTranslations } from "next-intl";
import { MoviePageSectionHeading } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  data: MovieOut;
  avatarUrl: string;
  t: (key: string) => string;
  isOwner: boolean;
  isAdmin: boolean;
};

export const MovieContent = ({ data, avatarUrl }: Props) => {
  const moviePartsT = useTranslations("MovieParts");

  return (
    <div className="min-w-0 space-y-6">
      <section className="space-y-3">
        <MoviePageSectionHeading hasLeftDivider>
          {moviePartsT("synopsis")}
        </MoviePageSectionHeading>
        <MovieDescription text={data.description} />
      </section>

      <MovieCrew
        movieKey={data.key}
        avatarURL={avatarUrl}
        actors={data.actors}
        directors={data.directors}
      />
    </div>
  );
};
