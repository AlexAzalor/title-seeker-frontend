import Image from "next/image";
import { useState } from "react";
import { Film } from "lucide-react";
import { useTranslations } from "next-intl";
import posterStyles from "@/components/movie/poster-colors/poster-colors.module.css";
import { POSTER_URL } from "@/lib/constants";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import styles from "../../console/search.module.css";
import wall from "../poster-wall/poster-wall.module.css";

const dimensions = {
  card: [130, 180],
  wall: [240, 360],
  focus: [480, 720],
  thumbnail: [120, 180],
};

export function ResultPoster({
  movie,
  variant,
}: {
  movie: SuperSearchMovieOut;
  variant: keyof typeof dimensions;
}) {
  const t = useTranslations();
  const [failed, setFailed] = useState(false);
  const [width, height] = dimensions[variant];
  return (
    <span
      className={`${variant === "card" ? styles.poster : wall.poster} ${posterStyles.frame}`}
    >
      {movie.poster && POSTER_URL && !failed ? (
        <Image
          onError={() => setFailed(true)}
          src={`${POSTER_URL}/posters/${movie.poster}`}
          alt=""
          width={width}
          height={height}
          blurDataURL="/static/blur-image.webp"
          placeholder="blur"
        />
      ) : (
        <span
          className={styles.noPoster}
          role="img"
          aria-label={t("MovieTournament.posterUnavailable")}
        >
          <Film />
        </span>
      )}
    </span>
  );
}
