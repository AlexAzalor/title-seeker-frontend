"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useMediaQuery } from "@/hooks/use-media-query";

import { Card, CardContent } from "@/components/ui/card";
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

  return (
    <section className="ts-last-seen-frame">
      <div className="ts-last-seen-corner-facets" aria-hidden="true">
        {[0, 1, 2, 3].map((corner) => (
          <span key={corner}>
            <svg viewBox="0 0 150 78" preserveAspectRatio="none">
              <path
                className="ts-last-seen-facet-depth"
                d="M0 34 31 16 70 21 0 78Z"
              />
              <path
                className="ts-last-seen-facet-shade"
                d="M31 16 58 0 150 0 70 21Z"
              />
              <path
                className="ts-last-seen-facet-shade"
                d="M0 34 31 16 18 42 0 78Z"
              />
              <path
                className="ts-last-seen-facet-lines"
                d="M0 34 31 16 70 21 150 0 M31 16 58 0 M31 16 18 42 0 78 M18 42 70 21 M8 28 16 31 M39 11 46 15 M86 13 103 8 M5 54 11 49"
                vectorEffect="non-scaling-stroke"
              />
              <path
                className="ts-last-seen-facet-glints"
                d="M0 34 17 24 M31 16 46 18 M58 0 82 0 M18 42 27 38"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </span>
        ))}
      </div>
      <h2 className="ts-last-seen-heading">{t("lastSeenTitles")}</h2>

      {isMobile ? (
        <ReusableSimpleCarousel items={movies}>
          {(title) => (
            <div className="p-1">
              <Card>
                <CardContent className="flex aspect-square items-center justify-center p-2">
                  <Link
                    prefetch={false}
                    href={`/movies/${title.key}#movie`}
                    scroll={true}
                    key={title.key}
                    className="flex flex-col items-center justify-start gap-3"
                  >
                    <Image
                      src={`${posterURL}/posters/${title.poster}`}
                      alt="Title Poster"
                      height={100}
                      width={80}
                      blurDataURL="/static/blur-image.webp"
                      placeholder="blur"
                      loading="lazy"
                    />
                  </Link>
                </CardContent>
              </Card>
            </div>
          )}
        </ReusableSimpleCarousel>
      ) : (
        <div className="ts-last-seen-scroll">
          <ul className="ts-last-seen-list">
            {movies.map((title) => (
              <li key={title.key} className="ts-last-seen-item">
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
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
