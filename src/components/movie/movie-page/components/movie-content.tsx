import type { MovieOut } from "@/orval_api/model";
import { MovieDescription } from "@/components/my-custom-ui/expandable-text";
import { MovieCrew } from "@/components/movie/movie-page/movie-crew";
import { useTranslations } from "next-intl";
import {
  MoviePageSectionHeading,
  MoviePageSurface,
} from "@/components/movie/movie-page/components/movie-page-surface";
import { VisualProfile } from "@/components/movie/movie-page/visual-profile.tsx/visual-profile";

type Props = {
  data: MovieOut;
  avatarUrl: string;
  isOwner: boolean;
};

export const MovieContent = ({ data, avatarUrl, isOwner }: Props) => {
  const moviePartsT = useTranslations("MovieParts");

  return (
    <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-6">
        <section className="space-y-3">
          <MoviePageSectionHeading hasLeftDivider>
            {moviePartsT("synopsis")}
          </MoviePageSectionHeading>
          <MovieDescription text={data.description} />
        </section>

        <MovieCrew
          avatarURL={avatarUrl}
          actors={data.actors}
        />
      </div>
      <MoviePageSurface className="min-w-0 p-4">
        <VisualProfile
          movieKey={data.key}
          radarData={data.visual_profile}
          isOwner={isOwner}
        />
      </MoviePageSurface>
    </div>
  );
};
