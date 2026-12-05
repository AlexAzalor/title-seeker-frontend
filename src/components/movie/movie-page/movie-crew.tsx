"use client";

import { useMediaQuery } from "@/hooks/use-media-query";

import { PersonLink } from "@/components/movie/movie-page/people-link";
import { CustomPeopleCarousel } from "@/components/my-custom-ui/custom-people-carousel";
import {
  FilterEnum,
  type MovieActorOut,
  type MoviePersonOut,
} from "@/orval_api/model";
import { CopyButton } from "./components/copy-button";
import { DirectorsList } from "./directors-list";
import { useTranslations } from "next-intl";
import { MoviePageSectionHeading } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  movieKey: string;
  actors: MovieActorOut[];
  directors: MoviePersonOut[];
  avatarURL: string;
};

export const MovieCrew = ({
  movieKey,
  actors,
  avatarURL,
  directors,
}: Props) => {
  const mq = useMediaQuery("(max-width: 1024px)");
  const actorsLength = mq ? 2 : 5;
  const t = useTranslations("Filters");

  return (
    <>
      <span className="sr-only" aria-label="movie-crew"></span>
      <div className="grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1.65fr)_1px_minmax(0,1fr)]">
        <section className="min-w-0 space-y-3">
          <MoviePageSectionHeading hasLeftDivider>
            {t("actor")}
          </MoviePageSectionHeading>
          <div className="select-none">
            {actors.length > actorsLength ? (
              <CustomPeopleCarousel
                people={actors}
                avatarURL={avatarURL}
                linkType={FilterEnum.actor}
                type="actors"
                itemClassName="basis-40 md:basis-40 lg:basis-40"
              />
            ) : (
              <div className="flex flex-wrap gap-3">
                {actors.map((actor) => (
                  <div key={actor.key} className="relative">
                    <CopyButton label={actor.full_name} className="absolute" />
                    <PersonLink
                      avatarURL={avatarURL}
                      person={actor}
                      linkQueryParam={FilterEnum.actor}
                      type="actors"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <span
          aria-hidden="true"
          className="ts-divider-horizontal ts-line-lit sm:hidden"
        />
        <span
          aria-hidden="true"
          className="ts-divider-vertical ts-line-lit hidden sm:block"
        />

        <DirectorsList
          movieKey={movieKey}
          avatarURL={avatarURL}
          directors={directors}
        />
      </div>
    </>
  );
};
