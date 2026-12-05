"use client";

import { useTranslations } from "next-intl";
import { useMediaQuery } from "@/hooks/use-media-query";

import { PersonLink } from "@/components/movie/movie-page/people-link";
import { CustomPeopleCarousel } from "@/components/my-custom-ui/custom-people-carousel";
import { FilterEnum, type MoviePersonOut } from "@/orval_api/model";
import { MoviePageSectionHeading } from "@/components/movie/movie-page/components/movie-page-surface";

type Props = {
  movieKey: string;
  directors: MoviePersonOut[];
  avatarURL: string;
};

export const DirectorsList = ({ avatarURL, directors = [] }: Props) => {
  const t = useTranslations("Filters");
  const mq = useMediaQuery("(max-width: 1024px)");
  const actorsLength = mq ? 2 : 5;

  return (
    <section className="min-w-0 space-y-3">
      <MoviePageSectionHeading hasLeftDivider>
        {directors.length > 1 ? t("directorPlural") : t("director")}
      </MoviePageSectionHeading>
      {directors.length > actorsLength ? (
        <CustomPeopleCarousel
          people={directors}
          avatarURL={avatarURL}
          linkType={FilterEnum.director}
          type="directors"
          itemClassName="basis-40 md:basis-40 lg:basis-40"
        />
      ) : (
        <div className="flex flex-wrap gap-3">
          {directors.map((director) => (
            <PersonLink
              avatarURL={avatarURL}
              key={director.key}
              person={director}
              linkQueryParam={FilterEnum.director}
              type="directors"
            />
          ))}
        </div>
      )}
    </section>
  );
};
