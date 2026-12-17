import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { EnergySeparator } from "@/components/my-custom-ui/energy-separator/energy-separator";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { Language, TopPerson } from "@/orval_api/model";
import styles from "./people-carousel/people-carousel.module.css";

type Props = {
  type: "actor" | "director";
  name: string;
  people: TopPerson[];
  lang: Language;
  avatarURL: string;
};

function FilmReel() {
  return (
    <svg
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path
        fillRule="evenodd"
        d="M11 1a10 10 0 0 1 6 18h5a1.5 1.5 0 0 1 0 3H11a10.5 10.5 0 0 1 0-21ZM11 4a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 11 4Zm0 10a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 11 14ZM6 9a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 6 9Zm10 0a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 16 9Zm-5 1.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"
      />
    </svg>
  );
}

/**
 * Stacks two-part names and leaves compound names free to wrap at word boundaries.
 * @example <PersonName name="James A. Mitchell" />
 */
function PersonName({ name }: { name: string }) {
  const parts = name.trim().split(/\s+/);
  const compact = parts.some((part) => part.length >= 10) || name.length > 19;

  return (
    <span className={styles.name}>
      <span className={compact ? styles.compact : undefined}>
        {parts.length === 2 ? parts.join("\n") : name}
      </span>
    </span>
  );
}

export function PeopleCarousel({ type, name, people, avatarURL }: Props) {
  const t = useTranslations("HomePage");

  return (
    <div className={styles.section} aria-label="people-carousel">
      <h2 className={styles.title}>{name}</h2>
      {people.length > 0 && (
        <Carousel
          className={styles.stage}
          aria-label={name}
          opts={{
            align: "start",
            dragFree: true,
            breakpoints: {
              "(prefers-reduced-motion: reduce)": { duration: 0 },
            },
          }}
        >
          <div className={styles.beam} aria-hidden="true">
            <EnergySeparator className={styles.energy} />
          </div>
          <CarouselContent className="relative ml-0 [justify-content:safe_center]">
            {people.map((person) => (
              <CarouselItem key={person.key} className={styles.slide}>
                <Link
                  href={`/super-search/?${type}=${person.key}`}
                  className={styles.person}
                  title={person.name}
                >
                  <span className={styles.orbit}>
                    <span className={styles.ring} aria-hidden="true">
                      <span className={styles.arcs} />
                    </span>
                    <Image
                      src={`${avatarURL}/${type}s/${person.avatar_url}`}
                      alt=""
                      className={styles.portrait}
                      height={96}
                      width={96}
                    />
                  </span>
                  <PersonName name={person.name} />
                  <span className={styles.count}>
                    <FilmReel />
                    <span aria-hidden="true">{person.movie_count}</span>
                    <span className="sr-only">
                      {t("movieCount", { count: person.movie_count })}
                    </span>
                  </span>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious
            variant="transparent"
            className={styles.arrow}
            aria-label={t("carouselPrevious")}
          >
            <ChevronLeft />
          </CarouselPrevious>
          <CarouselNext
            variant="transparent"
            className={styles.arrow}
            aria-label={t("carouselNext")}
          >
            <ChevronRight />
          </CarouselNext>
        </Carousel>
      )}
    </div>
  );
}
