import type { MovieOut } from "@/orval_api/model";
import { MovieDescription } from "@/components/my-custom-ui/expandable-text";
import { MovieCrew } from "@/components/movie/movie-page/movie-crew";
import { useTranslations } from "next-intl";
import {
  MoviePageSectionHeading,
  MoviePageSurface,
} from "@/components/movie/movie-page/components/movie-page-surface";
import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";
import { VisualProfile } from "@/components/movie/movie-page/visual-profile.tsx/visual-profile";

const SYNOPSIS_SURFACE_LIGHTS: readonly SurfaceLight[] = [
  {
    side: "top",
    position: 11,
    color: "var(--ts-cyan)",
    intensity: 0.76,
    spread: 76,
    inwardDepth: 26,
    bloom: 7,
    layered: true,
  },
  {
    side: "top",
    position: 86,
    color: "var(--ts-violet)",
    intensity: 0.76,
    spread: 78,
    inwardDepth: 26,
    bloom: 7,
    layered: true,
  },
  {
    side: "bottom",
    position: 32,
    color: "var(--ts-blue)",
    intensity: 0.72,
    spread: 72,
    inwardDepth: 24,
    bloom: 7,
    layered: true,
  },
  {
    side: "bottom",
    position: 60,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 90,
    inwardDepth: 30,
    bloom: 9,
    layered: true,
  },
  {
    side: "bottom",
    position: 91,
    color: "var(--ts-violet)",
    intensity: 0.78,
    spread: 70,
    inwardDepth: 24,
    bloom: 7,
    layered: true,
  },
  {
    side: "left",
    position: 38,
    color: "var(--ts-cyan)",
    intensity: 0.66,
    spread: 22,
    inwardDepth: 10,
    bloom: 4,
    layered: true,
  },
  {
    side: "right",
    position: 62,
    color: "var(--ts-violet)",
    intensity: 0.66,
    spread: 22,
    inwardDepth: 10,
    bloom: 4,
    layered: true,
  },
];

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
          <MoviePageSectionHeading hasLeftDivider className="relative flex-1">
            {moviePartsT("synopsis")}
          </MoviePageSectionHeading>
          <div className="ts-surface-crystal">
            <IlluminatedSurface
              lights={SYNOPSIS_SURFACE_LIGHTS}
              spotlightsOnly
            />
            <MovieDescription
              text={data.description}
              className="relative z-10 sm:max-w-none"
            />
          </div>
        </section>

        <MovieCrew avatarURL={avatarUrl} actors={data.actors} />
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
