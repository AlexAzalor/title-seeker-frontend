"use client";

import { memo, type RefObject, useCallback, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  AC_INITIAL_RATE,
  AC_MAX,
  checkRatingChanges,
  getMaxValue,
  H_INITIAL_RATE,
  HUMOR_MAX,
  INITIAL_RATE,
  RATING_MAX,
  SF_INITIAL_RATE,
  SF_MAX,
  VE_INITIAL_RATE,
  VS_MAX,
} from "@/components/movie/rating/utils";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RateSlider } from "@/components/movie/rating/rate-slider";
import { RatingTypeSelector } from "@/components/movie/rating/rating-type-selector";
import type { RatingDataOut } from "@/components/movie/add-movie/key-fields-form";
import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";

import {
  type MovieFormData,
  type MoviePreCreateDataQuickMovie,
  RatingCriterion,
  type UserRateMovieIn,
  type BaseRatingCriteria,
} from "@/orval_api/model";

const RATING_FRAME_LIGHTS: readonly SurfaceLight[] = [
  {
    side: "top",
    position: 50,
    color: "var(--ts-cyan)",
    intensity: 0.8,
    spread: 104,
    inwardDepth: 28,
    bloom: 9,
    layered: true,
  },
  {
    side: "left",
    position: 24,
    color: "var(--ts-cyan)",
    intensity: 0.7,
    spread: 74,
    inwardDepth: 24,
    bloom: 8,
    layered: true,
  },
  {
    side: "left",
    position: 72,
    color: "var(--ts-violet)",
    intensity: 0.68,
    spread: 72,
    inwardDepth: 24,
    bloom: 8,
    layered: true,
  },
  {
    side: "right",
    position: 28,
    color: "var(--ts-blue)",
    intensity: 0.7,
    spread: 74,
    inwardDepth: 24,
    bloom: 8,
    layered: true,
  },
  {
    side: "right",
    position: 72,
    color: "var(--ts-violet)",
    intensity: 0.72,
    spread: 72,
    inwardDepth: 24,
    bloom: 8,
    layered: true,
  },
  {
    side: "bottom",
    position: 50,
    color: "var(--ts-cyan)",
    intensity: 0.82,
    spread: 104,
    inwardDepth: 28,
    bloom: 9,
    layered: true,
  },
];

type Props = {
  ratingRef: RefObject<RatingDataOut>;
  quickMovie?: MoviePreCreateDataQuickMovie;
  parsedData?: MovieFormData;
  movieRateData?: BaseRatingCriteria;
  type?: RatingCriterion;
  onRateSubmit?: (data: UserRateMovieIn) => Promise<void>;
  movieKey?: string;
  isAdmin?: boolean;
};

const RateMovie = ({
  ratingRef,
  quickMovie,
  parsedData,
  movieRateData,
  type,
  onRateSubmit,
  movieKey,
  isAdmin,
}: Props) => {
  const session = useSession();
  const t = useTranslations("Other");
  const tRating = useTranslations("Rating");
  const [showValues, setShowValues] = useState(false);

  const [ratingCriteria, setRatingCriteria] = useState<RatingCriterion>(
    type ||
      quickMovie?.rating_criterion_type ||
      parsedData?.rating_criterion_type ||
      RatingCriterion.basic,
  );

  const isVisualEffects = ratingCriteria === RatingCriterion.visual_effects;
  const isScareFactor = ratingCriteria === RatingCriterion.scare_factor;
  const isHumor = ratingCriteria === RatingCriterion.humor;
  const isAnimationCartoon =
    ratingCriteria === RatingCriterion.animation_cartoon;

  const [states, setStates] = useState<BaseRatingCriteria>(
    movieRateData ||
      quickMovie?.rating_criteria ||
      parsedData?.rating_criteria ||
      INITIAL_RATE,
  );

  const {
    acting,
    plot_storyline,
    script_dialogue,
    music,
    enjoyment,
    production_design,
    visual_effects,
    scare_factor,
    humor,
    animation_cartoon,
  } = states;

  const updateState = useCallback(
    (value: number[], key: keyof BaseRatingCriteria) => {
      setStates((prev) => ({ ...prev, [key]: value[0] }));
    },
    [],
  );

  const handleShowValues = useCallback((show: boolean) => {
    setShowValues(show);
  }, []);

  const calculateRating = useCallback(() => {
    const ratingData: number[] = Object.values(states);

    const sumRate = ratingData.reduce(
      (sum, val) => Number(sum) + Number(val),
      0,
    );

    return Number(sumRate.toFixed(2));
  }, [states]);

  const determineRatingChanges = useCallback(() => {
    return checkRatingChanges(
      states,
      quickMovie?.rating_criteria || parsedData?.rating_criteria,
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
    );
  }, [
    states,
    quickMovie?.rating_criteria,
    parsedData?.rating_criteria,
    isVisualEffects,
    isScareFactor,
    isHumor,
    isAnimationCartoon,
  ]);

  const handleRateMovie = async () => {
    if (determineRatingChanges()) {
      toast.warning("No changes to save");
      return;
    }

    if (onRateSubmit && movieKey) {
      const data: UserRateMovieIn = {
        movie_key: movieKey,
        uuid: "some_uuid",
        rating: calculateRating(),
        rating_criteria: states,
        rating_criterion_type: ratingCriteria,
      };
      await onRateSubmit(data);
    } else {
      const data: RatingDataOut = {
        rating: calculateRating(),
        ratingCriterionType: ratingCriteria,
        ratingData: states,
      };

      ratingRef.current = data;

      toast.info("Rating saved");
    }
  };

  const {
    actingMax,
    musicMax,
    plotStorylineMax,
    productionDesignMax,
    scriptDialogueMax,
  } = useMemo(() => {
    const actingMax = getMaxValue(
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
      VS_MAX.acting,
      SF_MAX.acting,
      HUMOR_MAX.acting,
      AC_MAX.acting,
      RATING_MAX.acting,
    );

    const plotStorylineMax = getMaxValue(
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
      VS_MAX.plot_storyline,
      SF_MAX.plot_storyline,
      HUMOR_MAX.plot_storyline,
      AC_MAX.plot_storyline,
      RATING_MAX.plot_storyline,
    );

    const scriptDialogueMax = getMaxValue(
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
      VS_MAX.script_dialogue,
      SF_MAX.script_dialogue,
      HUMOR_MAX.script_dialogue,
      AC_MAX.script_dialogue,
      RATING_MAX.script_dialogue,
    );

    const productionDesignMax = getMaxValue(
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
      VS_MAX.production_design,
      SF_MAX.production_design,
      HUMOR_MAX.production_design,
      AC_MAX.production_design,
      RATING_MAX.production_design,
    );

    const musicMax = getMaxValue(
      isVisualEffects,
      isScareFactor,
      isHumor,
      isAnimationCartoon,
      VS_MAX.music,
      SF_MAX.music,
      HUMOR_MAX.music,
      AC_MAX.music,
      RATING_MAX.music,
    );

    return {
      actingMax,
      plotStorylineMax,
      scriptDialogueMax,
      productionDesignMax,
      musicMax,
    };
  }, [isAnimationCartoon, isHumor, isScareFactor, isVisualEffects]);

  const handleSelectRatingType = useCallback((value: RatingCriterion) => {
    setRatingCriteria(value);

    if (value === RatingCriterion.basic) {
      setStates(INITIAL_RATE);
      return;
    }
    if (value === RatingCriterion.visual_effects) {
      setStates(VE_INITIAL_RATE);
      return;
    }
    if (value === RatingCriterion.scare_factor) {
      setStates(SF_INITIAL_RATE);
      return;
    }
    if (value === RatingCriterion.humor) {
      setStates(H_INITIAL_RATE);
      return;
    }
    if (value === RatingCriterion.animation_cartoon) {
      setStates(AC_INITIAL_RATE);
      return;
    }
  }, []);

  const items = useMemo(() => {
    return [
      { value: RatingCriterion.basic, label: tRating("basic") },
      {
        value: RatingCriterion.visual_effects,
        label: tRating("visual_effects.name"),
      },
      {
        value: RatingCriterion.scare_factor,
        label: tRating("scare_factor.name"),
      },
      { value: RatingCriterion.humor, label: tRating("humor.name") },
      {
        value: RatingCriterion.animation_cartoon,
        label: tRating("animation_cartoon.name"),
      },
    ];
  }, [tRating]);

  return (
    <div
      className="ts-rating-frame w-full max-w-[594px]"
      aria-label="rate-movie"
    >
      <div className="ts-rating-frame-facets" aria-hidden="true" />

      <div className="ts-rating-frame ts-rating-frame-inner">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{ clipPath: "var(--_shape)" }}
          aria-hidden="true"
        >
          <IlluminatedSurface lights={RATING_FRAME_LIGHTS} spotlightsOnly />
        </div>

        <div className="relative z-10">
          {isAdmin && (
            <>
              <RatingTypeSelector
                items={items}
                label={tRating("ratingType.name")}
                onValueChange={handleSelectRatingType}
                defaultValue={ratingCriteria}
              />
              <div className="ts-rating-section-divider" aria-hidden="true" />
            </>
          )}

          <div>
            {!!visual_effects && (
              <div className="ts-rating-row-divider">
                <RateSlider
                  type="visual_effects"
                  value={visual_effects || 0}
                  max={RATING_MAX.visual_effects}
                  defaultValue={visual_effects}
                  onValueChange={updateState}
                  showValue={showValues}
                />
              </div>
            )}

            {!!scare_factor && (
              <div className="ts-rating-row-divider">
                <RateSlider
                  type="scare_factor"
                  value={scare_factor || 0}
                  max={RATING_MAX.scare_factor}
                  defaultValue={scare_factor}
                  onValueChange={updateState}
                  showValue={showValues}
                />
              </div>
            )}

            {!!humor && (
              <div className="ts-rating-row-divider">
                <RateSlider
                  type="humor"
                  value={humor || 0}
                  max={RATING_MAX.humor}
                  defaultValue={humor}
                  onValueChange={updateState}
                  showValue={showValues}
                />
              </div>
            )}

            {!!animation_cartoon && (
              <div className="ts-rating-row-divider">
                <RateSlider
                  type="animation_cartoon"
                  value={animation_cartoon || 0}
                  max={RATING_MAX.animation_cartoon}
                  defaultValue={animation_cartoon}
                  onValueChange={updateState}
                  showValue={showValues}
                />
              </div>
            )}

            <div className="ts-rating-row-divider">
              <RateSlider
                type="acting"
                value={acting}
                showValue={showValues}
                max={actingMax}
                defaultValue={acting}
                onValueChange={updateState}
                isCartoon={isAnimationCartoon}
              />
            </div>

            <div className="ts-rating-row-divider">
              <RateSlider
                type="plot_storyline"
                value={plot_storyline}
                max={plotStorylineMax}
                showValue={showValues}
                defaultValue={plot_storyline}
                onValueChange={updateState}
              />
            </div>

            <div className="ts-rating-row-divider">
              <RateSlider
                type="script_dialogue"
                value={script_dialogue}
                max={scriptDialogueMax}
                defaultValue={script_dialogue}
                onValueChange={updateState}
                showValue={showValues}
              />
            </div>

            <div className="ts-rating-row-divider">
              <RateSlider
                type="music"
                value={music}
                max={musicMax}
                showValue={showValues}
                defaultValue={music}
                onValueChange={updateState}
              />
            </div>

            <div className="ts-rating-row-divider">
              <RateSlider
                type="enjoyment"
                value={enjoyment}
                max={RATING_MAX.enjoyment}
                showValue={showValues}
                defaultValue={enjoyment}
                onValueChange={updateState}
              />
            </div>

            <div className="ts-rating-row-divider">
              <RateSlider
                type="production_design"
                value={production_design}
                max={productionDesignMax}
                defaultValue={production_design}
                onValueChange={updateState}
                showValue={showValues}
              />
            </div>
          </div>

          {session.status === "authenticated" && (
            <>
              <div className="ts-rating-section-divider" aria-hidden="true" />
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Switch id="show-values" onCheckedChange={handleShowValues} />
                  <Label htmlFor="show-values">{t("showValues")}</Label>
                </div>

                {showValues && (
                  <div>
                    {t("total")}: {calculateRating()}
                  </div>
                )}
              </div>

              <button
                type="button"
                className="bg-main-ui-purple hover:bg-dark-blue dark:hover:bg-main-ui-purple/70 mt-5 w-full rounded-2xl p-2 text-white transition-colors duration-200"
                onClick={handleRateMovie}
              >
                {t("saveRating")}
              </button>
            </>
          )}

          <div className="ts-rating-frame-terminal" aria-hidden="true">
            <span className="ts-rating-frame-terminal-core" />
          </div>
        </div>
      </div>
    </div>
  );
};

const RateMovieMemo = memo(RateMovie);

export { RateMovieMemo as RateMovie };
