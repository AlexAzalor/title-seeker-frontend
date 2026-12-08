"use client";

import { useMediaQuery } from "@/hooks/use-media-query";

import { PersonLink } from "@/components/movie/movie-page/people-link";
import { CustomPeopleCarousel } from "@/components/my-custom-ui/custom-people-carousel";
import { FilterEnum, type MovieActorOut } from "@/orval_api/model";
import { CopyButton } from "./components/copy-button";
import { useTranslations } from "next-intl";
import { MoviePageSectionHeading } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  actors: MovieActorOut[];
  avatarURL: string;
};

export const MovieCrew = ({ actors, avatarURL }: Props) => {
  const mq = useMediaQuery("(max-width: 1024px)");
  const actorsLength = mq ? 2 : 4;
  const t = useTranslations("Filters");

  return (
    <>
      <span className="sr-only" aria-label="movie-crew"></span>
      <section className="min-w-0 space-y-3">
        <MoviePageSectionHeading hasLeftDivider className="relative flex-1">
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
    </>
  );
};
