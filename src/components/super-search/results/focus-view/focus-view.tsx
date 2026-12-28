import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { posterStyle } from "@/components/movie/poster-colors/poster-colors";
import palette from "@/components/movie/poster-colors/poster-colors.module.css";
import { Button } from "@/components/ui/button";
import type { SuperSearchMovieOut } from "@/orval_api/model";
import { useSearch } from "../../console/search-context";
import controls from "../../console/search.module.css";
import { ResultPoster } from "../poster/result-poster";
import wall from "../poster-wall/poster-wall.module.css";
import { FocusMovie } from "./focus-movie";
import { useFocusStrip } from "./use-focus-strip";
import { useStripMotion } from "./use-strip-motion";
import styles from "./focus-view.module.css";

type Props = {
  movies: SuperSearchMovieOut[];
  page: number;
  size: number;
  pages: number;
  total: number;
};

/**
 * Keep the selected position independent of filmstrip scrolling and loading.
 * @example <FocusView movies={items} page={1} size={9} pages={10} total={86} />
 */
export function FocusView({
  movies: initial,
  page,
  size,
  pages,
  total,
}: Props) {
  const t = useTranslations();
  const { pending, params } = useSearch();
  const { viewport, movies, offset, status, retry } = useFocusStrip(
    initial,
    page,
    pages,
    size,
  );
  const [position, setPosition] = useState(() => {
    const key = params.get("focus");
    return (
      offset +
      Math.max(
        0,
        movies.findIndex((item) => item.key === key),
      )
    );
  });
  const index = position - offset;
  const movie = movies[index];
  const selectedPage = Math.floor(position / size) + 1;
  const selected = useRef<HTMLButtonElement>(null);
  const keyboard = useRef(false);
  const first = index === 0;
  const last = index === movies.length - 1;

  useEffect(() => {
    if (pending) return;
    const url = new URL(window.location.href);
    const currentPage = Number(url.searchParams.get("page") ?? 1);
    if (
      url.searchParams.get("focus") === movie.key &&
      currentPage === selectedPage
    )
      return;
    if (currentPage !== selectedPage)
      url.searchParams.set("page", String(selectedPage));
    url.searchParams.set("focus", movie.key);
    window.history.replaceState(null, "", url);
  }, [pending, selectedPage, movie.key]);

  useEffect(() => {
    if (keyboard.current) selected.current?.focus({ preventScroll: true });
    keyboard.current = false;
  }, [movie.key]);

  useStripMotion(viewport, selected, position);

  function step(direction: -1 | 1, fromKeyboard = false) {
    if (pending || (direction === -1 ? first : last)) return;
    keyboard.current = fromKeyboard;
    setPosition(position + direction);
  }

  return (
    <section
      aria-label={t("SuperSearch.focus")}
      className={`${styles.focus} ${palette.palette}`}
      style={posterStyle(movie.poster_colors)}
    >
      <FocusMovie movie={movie} />
      <div
        role="group"
        className={styles.strip}
        aria-label={t("SuperSearch.movies")}
        onKeyDownCapture={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            step(event.key === "ArrowLeft" ? -1 : 1, true);
          }
        }}
      >
        <Button
          variant="ghost"
          size="icon"
          className={`${controls.control} ${styles.arrow}`}
          aria-label={t("SuperSearch.previousMovie")}
          onClick={() => step(-1)}
          disabled={pending || first}
        >
          <ChevronLeft />
        </Button>
        <div
          ref={viewport}
          className={styles.posters}
          data-align={
            pages === 1 ? "center" : page === pages ? "end" : undefined
          }
          aria-busy={status === "loading"}
          onDragStart={(event) => event.preventDefault()}
        >
          {movies.map((item, i) => (
            <Button
              key={`${offset + i}-${item.key}`}
              ref={i === index ? selected : undefined}
              variant="ghost"
              aria-label={item.title}
              title={item.title}
              aria-pressed={i === index}
              tabIndex={i === index ? 0 : -1}
              className={`${wall.card} ${styles.thumbnail} ${palette.palette}`}
              style={posterStyle(item.poster_colors)}
              disabled={pending}
              onClick={() => setPosition(offset + i)}
            >
              <ResultPoster movie={item} variant="thumbnail" />
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className={`${controls.control} ${styles.arrow}`}
          aria-label={t("SuperSearch.nextMovie")}
          onClick={() => step(1)}
          disabled={pending || last}
        >
          <ChevronRight />
        </Button>
      </div>
      <output className={`${controls.control} ${styles.position}`}>
        {t("SuperSearch.moviePosition", { current: position + 1, total })}
        {status === "loading" && (
          <span className="sr-only">{t("AuditLog.loadingMore")}</span>
        )}
        {status === "failed" && (
          <Button variant="ghost" size="sm" onClick={retry}>
            {t("AuditLog.retry")}
          </Button>
        )}
      </output>
    </section>
  );
}
