import {
  ChartNoAxesColumnIncreasing,
  Info,
  SquareArrowOutUpRight,
  Star,
  UserRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { LucideIcon } from "lucide-react";

import { TooltipWrapper } from "@/components/my-custom-ui/tooltip-wrapper";
import type { MovieOut } from "@/orval_api/model";

import styles from "./rating-display.module.css";
import { MoviePageSectionHeading } from "../movie-page-surface";
import Link from "next/link";

type RatingCardProps = {
  label: string;
  description: string;
  value: number;
  count?: number;
  icon: LucideIcon;
  variant: "primary" | "average" | "owner";
};

function RatingCard({
  label,
  description,
  value,
  count,
  icon: Icon,
  variant,
}: RatingCardProps) {
  return (
    <div className={`${styles.card} ${styles[variant]}`} title={description}>
      <div className={styles.heading}>
        <Icon aria-hidden="true" className={styles.icon} />
        <span className={styles.label}>{label}</span>
        <TooltipWrapper content={description}>
          <Info aria-label={description} height={16} width={16} />
        </TooltipWrapper>
        <span aria-hidden="true" className={styles.line} />
      </div>
      <div className={styles.value}>
        <span>{value}</span>
        {count !== undefined && <span className={styles.count}>({count})</span>}
      </div>
    </div>
  );
}

export function RatingDisplay({
  data,
  isOwner,
}: {
  data: MovieOut;
  isOwner: boolean;
}) {
  const t = useTranslations("Rating");
  const ratingTypeT = useTranslations("Rating.ratingType");
  const rating = isOwner
    ? data.owner_rating
    : data.user_rating || data.overall_average_rating;
  const ratingLabel =
    data.user_rating || (data.owner_rating && isOwner)
      ? ratingTypeT("my")
      : ratingTypeT("overall");

  return (
    <div className={styles.container}>
      <MoviePageSectionHeading className="mb-2 min-w-0 flex-1">
        Rating
        <Link href="/help-center" className="mx-auto">
          <SquareArrowOutUpRight size={16} />
        </Link>
      </MoviePageSectionHeading>
      <div className={styles.grid}>
        <RatingCard
          label={t("name")}
          description={ratingLabel}
          value={rating}
          count={!data.user_rating && !isOwner ? data.ratings_count : undefined}
          icon={Star}
          variant="primary"
        />
        <div className={styles.secondary}>
          {(data.user_rating || isOwner) && (
            <RatingCard
              label={ratingTypeT("overall")}
              description={ratingTypeT("overallDescription")}
              value={data.overall_average_rating}
              count={data.ratings_count}
              icon={ChartNoAxesColumnIncreasing}
              variant="average"
            />
          )}
          {!isOwner && (
            <RatingCard
              label={ratingTypeT("owner")}
              description={ratingTypeT("ownerDescription")}
              value={data.owner_rating}
              icon={UserRound}
              variant="owner"
            />
          )}
        </div>
      </div>
    </div>
  );
}
