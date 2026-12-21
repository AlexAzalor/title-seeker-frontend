"use client";

import Link from "next/link";
import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Info,
  Lightbulb,
  LogOut,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import cinema from "./cinema/cinema.module.css";
import styles from "./cinema/hall.module.css";
import { ReelCrest } from "./cinema/reel-crest";
import { ResultPosters } from "./cinema/results/result-posters";
import results from "./cinema/results/results.module.css";
import { Intermission } from "./cinema/intermission/intermission";
import intermission from "./cinema/intermission/intermission.module.css";
import type { Language } from "@/orval_api/model";
import { QUARTER_FINAL_SIZE, type Bracket } from "./bracket";
import { MovieCard, Poster } from "./movie-card";

export const ROUND_TRANSITION_MS = 2500;

function DuelHint() {
  const t = useTranslations("MovieTournament");
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 10_000);
    return () => {
      clearTimeout(timer);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }

  function scheduleClose() {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  }

  if (!visible) return null;
  return (
    <div className="absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? 0 : 0.2 }}
      >
        <Popover
          open={open}
          onOpenChange={(value) => {
            cancelClose();
            setOpen(value);
          }}
        >
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label={t("duelHintLabel")}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") {
                  cancelClose();
                  setOpen(true);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === "mouse") scheduleClose();
              }}
              className={styles.hint}
            >
              <Info aria-hidden="true" className="size-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            collisionPadding={12}
            onOpenAutoFocus={(event) => event.preventDefault()}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") cancelClose();
            }}
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") scheduleClose();
            }}
            className={cn(
              cinema.overlay,
              "max-h-[70dvh] w-[min(22rem,calc(100vw-24px))] space-y-4 overflow-y-auto",
            )}
          >
            <div className="flex items-center gap-2 font-semibold">
              <Lightbulb
                aria-hidden="true"
                className="text-ts-accent size-5 shrink-0"
              />
              <p>{t("duelHintTitle")}</p>
            </div>
            <ol className="marker:text-ts-accent list-decimal space-y-2 pl-5 leading-relaxed marker:font-semibold">
              <li>{t("duelHintPoster")}</li>
              <li>{t("duelHintTitleFamiliar")}</li>
              <li>{t("duelHintDate")}</li>
            </ol>
            <p className="text-ts-fg-muted flex gap-2 text-sm leading-relaxed">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{t("duelHintDetails")}</span>
            </p>
          </PopoverContent>
        </Popover>
      </motion.div>
    </div>
  );
}

/**
 * Count only time when a duel is playable and the tab is visible. Restarting
 * on the first duel must reset the clock even if the bracket hasn't changed.
 * @example const elapsed = useDecisionTime(bracket, locked, restart);
 */
function useDecisionTime(bracket: Bracket, locked: boolean, restart: number) {
  const started = useRef<number | null>(null);
  const elapsed = useRef(0);

  useLayoutEffect(() => {
    if (locked) return;

    elapsed.current = 0;
    started.current = document.hidden ? null : performance.now();
    function onVisibilityChange() {
      const now = performance.now();
      if (started.current !== null) elapsed.current += now - started.current;
      started.current = document.hidden ? null : now;
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [bracket, locked, restart]);

  return () =>
    elapsed.current +
    (started.current === null ? 0 : performance.now() - started.current);
}

export function GameView({
  bracket,
  size,
  posterUrl,
  lang,
  selected,
  locked,
  select,
  startOver,
  exit,
  avatarURL,
}: {
  bracket: Bracket;
  size: number;
  posterUrl: string;
  avatarURL: string;
  lang: Language;
  selected: string | null;
  locked: boolean;
  select: (key: string, decisionMs: number) => void;
  startOver: () => void;
  exit: () => void;
}) {
  const t = useTranslations("MovieTournament");
  const reduced = useReducedMotion();
  const [restart, setRestart] = useState(0);
  const decisionTime = useDecisionTime(bracket, locked, restart);
  const pair = bracket.round.slice(bracket.duel * 2, bracket.duel * 2 + 2);
  const total = size - 1;
  const betweenRounds =
    !reduced &&
    locked &&
    selected === null &&
    bracket.roundNumber > 1 &&
    bracket.duel === 0;
  const roundName =
    bracket.round.length === 2
      ? t("final")
      : bracket.round.length === 4
        ? t("semiFinal")
        : bracket.round.length === QUARTER_FINAL_SIZE
          ? t("quarterFinal")
          : t("round", { number: bracket.roundNumber });
  return (
    <div
      className={styles.hall}
      style={
        {
          "--intermission-duration": `${ROUND_TRANSITION_MS}ms`,
        } as CSSProperties
      }
    >
      {betweenRounds && <Intermission roundName={roundName} />}
      <header className={cn(styles.heading, betweenRounds && intermission.dim)}>
        <h1 aria-live="polite" className={styles.round}>
          {roundName}
        </h1>
        <p className={styles.progressText}>
          {t("duel", {
            current: bracket.duel + 1,
            total: bracket.round.length / 2,
          })}{" "}
          · {t("progress", { current: bracket.history.length, total })}
        </p>
        <div
          role="progressbar"
          aria-label={t("progressLabel")}
          aria-valuenow={bracket.history.length}
          aria-valuemin={0}
          aria-valuemax={total}
          className={styles.progress}
        >
          <motion.div
            className="h-full"
            initial={false}
            animate={{ width: `${(bracket.history.length / total) * 100}%` }}
            transition={{ duration: reduced ? 0 : 0.25 }}
          />
        </div>
        <p className={styles.prompt}>{t("choose")}</p>
      </header>
      <div
        inert={betweenRounds}
        className={cn(styles.match, betweenRounds && intermission.dim)}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${bracket.roundNumber}-${bracket.duel}`}
            className={styles.pair}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.15 }}
          >
            {pair.map((movie) => (
              <MovieCard
                key={movie.key}
                movie={movie}
                posterUrl={posterUrl}
                avatarURL={avatarURL}
                lang={lang}
                selected={selected === movie.key}
                locked={locked}
                onSelect={() => select(movie.key, decisionTime())}
              />
            ))}
          </motion.div>
        </AnimatePresence>
        {!locked && (
          <DuelHint key={`${bracket.roundNumber}-${bracket.duel}-${restart}`} />
        )}
      </div>
      <div className={styles.actions}>
        <Button
          type="button"
          variant="transparent"
          onClick={() => {
            setRestart((value) => value + 1);
            startOver();
          }}
        >
          <RotateCcw /> {t("startOver")}
        </Button>
        <Button type="button" variant="transparent" onClick={exit}>
          <LogOut /> {t("exit")}
        </Button>
      </div>
    </div>
  );
}

export function ResultView({
  bracket,
  posterUrl,
  playAgain,
}: {
  bracket: Bracket;
  posterUrl: string;
  playAgain: () => void;
}) {
  const t = useTranslations("MovieTournament");
  const reduced = useReducedMotion();
  const winner = bracket.winner;
  if (!winner) return null;
  return (
    <section className={cn(styles.hall, results.hall)}>
      <div className={results.screen}>
        <header className={results.heading}>
          <p className={styles.round}>
            <Trophy aria-hidden />
            {t("winner")}
          </p>
          <h1 title={winner.title} className="line-clamp-2 break-words">
            {winner.title}
          </h1>
        </header>
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduced ? 0 : 0.5 }}
          className={results.winner}
        >
          <Poster
            movie={winner}
            fallback={<ReelCrest />}
            posterUrl={posterUrl}
            sizes="(max-width: 767px) 42vw, 400px"
          />
        </motion.div>
        <Button asChild variant="transparent" className={results.more}>
          <Link
            href={`/movies/${encodeURIComponent(winner.key)}#movie`}
            prefetch={false}
          >
            {t("moviePage")} <ArrowRight />
          </Link>
        </Button>
        <ResultPosters bracket={bracket} posterUrl={posterUrl} />
      </div>
      <Button
        variant="transparent"
        size="lg"
        className={cn(cinema.gold, styles.again)}
        onClick={playAgain}
      >
        <RotateCcw />
        {t("playAgain")}
      </Button>
    </section>
  );
}
