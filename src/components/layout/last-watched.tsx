"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useMediaQuery } from "@/hooks/use-media-query";

import { CrystalFacets } from "@/components/my-custom-ui/crystal-facets/crystal-facets";
import { useLastWatchedStore } from "@/lib/store";
import { ReusableSimpleCarousel } from "@/components/my-custom-ui/reusable-simple-carousel";

type Props = {
  posterURL: string;
};

export const LastSeenTitles = ({ posterURL }: Props) => {
  const t = useTranslations("Other");
  const isMobile = useMediaQuery("(max-width: 1024px)");

  const movies = useLastWatchedStore((s) => s.movies);
  const loadFromStorage = useLastWatchedStore((s) => s.loadFromStorage);

  useEffect(() => {
    if (movies.length === 0) {
      loadFromStorage();
    }
  }, [loadFromStorage, movies.length]);

  if (movies.length === 0) return null;

  const renderPoster = (title: (typeof movies)[number]) => (
    <Link
      prefetch={false}
      href={`/movies/${title.key}#movie`}
      className="ts-last-seen-poster"
    >
      <Image
        src={`${posterURL}/posters/${title.poster}`}
        alt="Title Poster"
        className="ts-last-seen-poster-image"
        height={100}
        width={80}
        blurDataURL="/static/blur-image.webp"
        placeholder="blur"
        loading="lazy"
      />
    </Link>
  );

  return (
    <section className="ts-last-seen-frame">
      <CrystalFacets />
      <h2 className="ts-last-seen-heading">{t("lastSeenTitles")}</h2>

      {isMobile ? (
        <ReusableSimpleCarousel
          items={movies}
          className="ts-last-seen-track max-w-none"
        >
          {renderPoster}
        </ReusableSimpleCarousel>
      ) : (
        <div className="ts-last-seen-scroll">
          <ul className="ts-last-seen-list">
            {movies.map((title) => (
              <li key={title.key} className="ts-last-seen-item">
                {renderPoster(title)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
