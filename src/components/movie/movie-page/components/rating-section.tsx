import type { MovieOut } from "@/orval_api/model";
import { MovieRateBox } from "@/components/movie/movie-page/movie-rate-box";
import { RatingDisplay } from "@/components/movie/movie-page/components/rating-display/rating-display";
import { MoviePageSurface } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  data: MovieOut;
  isOwner: boolean;
  isAdmin: boolean;
};
export const RatingSection = ({ data, isOwner, isAdmin }: Props) => {
  return (
    <>
      <MoviePageSurface className="w-full p-4">
        <RatingDisplay data={data} isOwner={isOwner} />
      </MoviePageSurface>

      <MoviePageSurface className="w-full p-4">
        <MovieRateBox
          movieKey={data.key}
          ratingType={data.rating_criterion}
          isAdmin={isAdmin}
          isUserRated={!!data.user_rating}
          userRatingData={data.user_rating_criteria}
          overallRatingCriteria={data.overall_average_rating_criteria}
        />
      </MoviePageSurface>
    </>
  );
};
