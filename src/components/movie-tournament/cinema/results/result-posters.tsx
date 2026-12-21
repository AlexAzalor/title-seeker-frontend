import Link from "next/link";
import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { QUARTER_FINAL_SIZE, type Bracket } from "../../bracket";
import { Poster } from "../../movie-card";
import { ReelCrest } from "../reel-crest";
import cinema from "../cinema.module.css";
import styles from "./results.module.css";

/**
 * The last seven duels are the four quarterfinals, two semifinals and final.
 * Read these picks backwards to show the runner-up first and skip the winner.
 * @example const picks = selectedFilms(bracket);
 */
function selectedFilms({ history, winner }: Bracket) {
  const seen = new Set([winner?.key]);
  const picks = history.slice(-(QUARTER_FINAL_SIZE - 1));
  return picks.reverse().filter(({ key }) => {
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function SpecialFilmInfo({ decisionMs }: { decisionMs: number }) {
  const t = useTranslations("MovieTournament");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="transparent"
          size="icon"
          className={styles.info}
          aria-label={t("specialFilmInfo")}
        >
          <Info aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        collisionPadding={12}
        aria-label={t("specialFilmInfo")}
        className={cn(
          cinema.overlay,
          "w-[min(18rem,calc(100vw-24px))] text-sm leading-relaxed",
        )}
      >
        {t("specialFilmHelp", { seconds: Math.round(decisionMs / 100) / 10 })}
      </PopoverContent>
    </Popover>
  );
}

export function ResultPosters({
  bracket,
  posterUrl,
}: {
  bracket: Bracket;
  posterUrl: string;
}) {
  const t = useTranslations("MovieTournament");
  const { special } = bracket;
  const picks = selectedFilms(bracket);
  if (special) picks.push(special.movie);
  return (
    <section aria-label={t("resultPosters")}>
      {picks.map((movie) => {
        const featured = special?.movie.key === movie.key;
        return (
          <div className={styles.case} key={movie.key} data-special={featured}>
            <Link
              href={`/movies/${encodeURIComponent(movie.key)}#movie`}
              prefetch={false}
              aria-label={movie.title}
              title={movie.title}
            >
              <Poster
                movie={movie}
                fallback={<ReelCrest />}
                posterUrl={posterUrl}
                sizes="(max-aspect-ratio: 1/1) 20vw, 10vw"
              />
              <span className={styles.caption}>{movie.title}</span>
            </Link>
            {featured && <SpecialFilmInfo decisionMs={special.decisionMs} />}
          </div>
        );
      })}
    </section>
  );
}
