import type { MovieOut } from "@/orval_api/model";
import { CustomTabs } from "@/components/my-custom-ui/custom-tabs";
import { VisualProfile } from "@/components/movie/movie-page/visual-profile.tsx/visual-profile";
import { MovieRateBox } from "@/components/movie/movie-page/movie-rate-box";
import { useTranslations } from "next-intl";
import { RatingDisplay } from "@/components/movie/movie-page/components/rating-display/rating-display";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  data: MovieOut;
  avatarUrl: string;

  isOwner: boolean;
  isAdmin: boolean;
};
export const VPRating = ({ data, isOwner, isAdmin }: Props) => {
  const t = useTranslations("Rating");
  return (
    <>
      <MoviePageSurface className="w-full p-4">
        <RatingDisplay data={data} isOwner={isOwner} />
      </MoviePageSurface>

      <MoviePageSurface className="w-full p-4">
        <CustomTabs
          className="w-full max-w-full sm:mx-auto"
          tabs={[
            {
              key: "visual-profile",
              name: t("visualProfile.name"),
              component: (
                <VisualProfile
                  key="visual-profile"
                  movieKey={data.key}
                  radarData={data.visual_profile}
                  isOwner={isOwner}
                />
              ),
            },
            {
              key: "movie-rate-box",
              name: t("name"),
              component: (
                <MovieRateBox
                  key="movie-rate-box"
                  movieKey={data.key}
                  ratingType={data.rating_criterion}
                  isAdmin={isAdmin}
                  isUserRated={!!data.user_rating}
                  userRatingData={data.user_rating_criteria}
                  overallRatingCriteria={data.overall_average_rating_criteria}
                />
              ),
            },
          ]}
        />
      </MoviePageSurface>
    </>
  );
};
