import { useMemo, useRef, type CSSProperties } from "react";
import { ItemsSelector } from "@/components/my-custom-ui/items-list-selector";
import { Command } from "@/components/ui/command";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Focus, Orbit, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSearch } from "../console/search-context";
import controls from "../console/search.module.css";
import type {
  DisplayStar,
  Size,
  projectGalaxy,
  Connection,
  Point,
} from "./layout";
import { config } from "./config";
import styles from "./galaxy-map.module.css";

export function Legend({ colors }: { colors?: Map<string, string> }) {
  const { active } = useSearch();
  const t = useTranslations("SuperSearch");
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className={controls.control}
          title={t("legend")}
          aria-label={t("legend")}
        >
          <BookOpen />
          <span>{t("legend")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        className={`${controls.theme} ${styles.legend}`}
        closeLabel={t("close")}
      >
        <DialogTitle className={controls.heading}>
          <Orbit />
          {t("galaxyMap")} · {t("legend")}
        </DialogTitle>
        <DialogDescription>{t("mapHint")}</DialogDescription>
        {colors && colors.size > 0 && (
          <div className={styles.swatches}>
            {active.map((item) => {
              const key = item.category + ":" + item.key;
              const color = colors.get(key);
              return (
                color && (
                  <span key={key}>
                    <i style={{ backgroundColor: color }} />
                    {item.name}
                  </span>
                )
              );
            })}
          </div>
        )}
        {(
          ["core", "distance", "groups", "connections", "explore"] as const
        ).map((key) => (
          <section key={key}>
            <strong>{t("guide." + key + ".title")}</strong>
            <p>{t("guide." + key + ".text")}</p>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Resolve selected names from the localized catalog. Show percentages outside
 * a requested range separately from missing values. @example <MovieInfo {...details} />
 */
export function MovieInfo({
  star,
  colors,
  width,
  height,
  similarity,
  anchor,
  onExplore,
  onClose,
  pinned,
}: {
  star: DisplayStar;
  colors: Map<string, string>;
  width: number;
  height: number;
  similarity?: number;
  anchor?: string;
  onExplore: () => void;
  onClose: () => void;
  pinned: boolean;
}) {
  const t = useTranslations("SuperSearch");
  const { active } = useSearch();
  const locale = useLocale();
  const number = (value: number | null | undefined) =>
    value == null
      ? "—"
      : value.toLocaleString(locale, { maximumFractionDigits: 1 });
  const { movie: m } = star;
  const score = number(m.score) + " / 100";
  const position = cornerPosition(
    star,
    { width, height },
    pinned ? star.radius : undefined,
  );
  if (!pinned)
    return (
      <aside
        className={styles.preview}
        role="tooltip"
        style={{ ...position, borderColor: star.color }}
      >
        <strong>
          {m.title} {m.year && <small>({m.year})</small>}
        </strong>
        <div>
          <span>{t("overallScore")}</span>
          <b>{score}</b>
        </div>
        <small>{t("pinDetails")}</small>
      </aside>
    );
  const selected = active.filter((i) => i.category && !i.excluded);
  return (
    <aside
      className={styles.info}
      aria-label={m.title}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
      aria-live="polite"
      style={{ ...position, borderColor: star.color }}
    >
      <header>
        <strong>
          {m.title} {m.year && <small>({m.year})</small>}
        </strong>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={t("close")}
        >
          <X />
        </Button>
      </header>
      <div className={styles.facts}>
        <span title={t("averageRating")}>
          <Star />
          {number(m.average_rating)}
        </span>
        <span>{t("minutes", { value: m.duration })}</span>
        <b>{t("region." + star.region)}</b>
      </div>
      <dl>
        <div>
          <dt>{t("overallScore")}</dt>
          <dd>{score}</dd>
        </div>
        {anchor && (
          <div>
            <dt>{t("similarityTo", { title: anchor })}</dt>
            <dd>{similarity == null ? "—" : number(similarity) + "%"}</dd>
          </div>
        )}
        <div>
          <dt>{t("matchPercent")}</dt>
          <dd>
            {m.filter_match === null ? "—" : number(m.filter_match) + "%"}
          </dd>
        </div>
        <div>
          <dt>{t("coverage")}</dt>
          <dd>{selected.length ? `${m.coverage}/${selected.length}` : "—"}</dd>
        </div>
        <div>
          <dt>{t("visualIntensity")}</dt>
          <dd>
            {m.visual_average === null
              ? "—"
              : number(m.visual_average) + " / 5"}
          </dd>
        </div>
      </dl>
      {selected.length > 0 && (
        <ul>
          {selected.map((item) => {
            const key = item.category + ":" + item.key;
            const value = m.matches[key];
            const outside = m.outside_range?.[key];
            return (
              <li key={key} data-category={item.category}>
                <span>
                  <i style={{ backgroundColor: colors.get(key) }} />
                  {item.name}
                </span>
                <b>
                  {outside !== undefined
                    ? t("outsideRange", { value: number(outside) })
                    : value === undefined
                      ? t("missing")
                      : item.category === "visual_profile"
                        ? t("matched")
                        : number(value) + "%"}
                </b>
              </li>
            );
          })}
        </ul>
      )}
      <footer>
        {!anchor || star.region !== "core" ? (
          <Button
            variant="ghost"
            className={controls.control}
            data-lit
            onClick={onExplore}
          >
            <Focus />
            {t("exploreSimilar")}
          </Button>
        ) : null}
        <Button asChild variant="ghost" className={controls.control}>
          <Link href={`/movies/${m.key}#movie`} prefetch={false}>
            {t("movieDetails")}
            <ArrowUpRight />
          </Link>
        </Button>
      </footer>
    </aside>
  );
}

/**
 * Reserve the opposite upper corner for inspection. On narrow maps the preview
 * fits beside the zoom controls and pinned details use the space above or below
 * the selected poster, whichever is larger.
 * @example cornerPosition(star, size, star.radius)
 */
function cornerPosition(
  { x, y }: Point,
  { width, height }: Size,
  pinnedRadius?: number,
): CSSProperties {
  if (width >= config.compactWidth)
    return x < width / 2 ? { right: 9, top: 9 } : { left: 9, top: 9 };
  if (pinnedRadius === undefined) return { left: 9, bottom: 5 };
  const above = y - pinnedRadius - 18;
  const below = height - y - pinnedRadius - 63;
  const maxHeight = Math.min(height - 66, Math.max(140, above, below));
  return above > below
    ? { left: 9, top: 9, maxHeight }
    : { left: 9, bottom: 54, maxHeight };
}

/**
 * Place the interactive movie list beside its count and anchor it at the same relative height
 * as the pointer. If neither side fits, use the opposite end of the panel.
 * @example panelPosition(bubble,bubble.diameter/2,300,size)
 */
function panelPosition(
  { x, y }: Point,
  radius: number,
  maxWidth: number,
  size: Size,
): CSSProperties {
  const width = Math.min(maxWidth, size.width - 12);
  const start = x < size.width / 2 ? x + radius + 6 : x - radius - 6 - width;
  const left = Math.max(6, Math.min(size.width - width - 6, start));
  const top =
    left === start
      ? Math.max(6, Math.min(size.height - 6, y))
      : y < size.height / 2
        ? size.height - 6
        : 6;
  const fraction = (top - 6) / Math.max(1, size.height - 12);
  return { width, left, top, transform: `translateY(-${fraction * 100}%)` };
}

type Bubble = ReturnType<typeof projectGalaxy>["bubbles"][number];

/**
 * Keep the list next to its count while zooming. Use keys to distinguish
 * remakes with identical titles and search by localized title and year.
 * @example <MoreMovies {...controls} bubble={group} size={viewport} />
 */
export function MoreMovies({
  bubble,
  size,
  open,
  onStay,
  onOpen,
  onLeave,
  onClose,
  onExplore,
}: {
  bubble: Bubble;
  size: Size;
  open: boolean;
  onStay: () => void;
  onOpen: () => void;
  onLeave: () => void;
  onClose: () => void;
  onExplore: (key: string) => void;
}) {
  const t = useTranslations("SuperSearch");
  const locale = useLocale();
  const scores = useMemo(
    () => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    [locale],
  );
  const { x, y, diameter, color, movies } = bubble;
  const label = t("moreMovies", { count: movies.length });
  const input = useRef<HTMLDivElement>(null);
  const items = useMemo(
    () =>
      open
        ? movies.map((m) => ({
            key: m.key,
            score: m.score,
            name: m.title + (m.year ? " (" + m.year + ")" : ""),
          }))
        : [],
    [movies, open],
  );
  const names = useMemo(
    () => new Map(items.map((i) => [i.key, i.name.toLocaleLowerCase()])),
    [items],
  );
  if (
    x + diameter / 2 < 0 ||
    x - diameter / 2 > size.width ||
    y + diameter / 2 < 0 ||
    y - diameter / 2 > size.height
  )
    return null;
  return (
    <div
      onPointerEnter={onStay}
      onPointerLeave={onLeave}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      style={{ "--light": color } as CSSProperties}
    >
      <Button
        variant="ghost"
        size="icon"
        className={styles.bubble}
        style={{
          left: x,
          top: y,
          width: diameter,
          height: diameter,
          fontSize: Math.max(10, diameter / (movies.length >= 100 ? 3.3 : 2.6)),
        }}
        aria-label={label}
        aria-expanded={open}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") onOpen();
        }}
        onFocus={onOpen}
        onClick={() => {
          onOpen();
          requestAnimationFrame(() =>
            input.current?.querySelector("input")?.focus(),
          );
        }}
      >
        +{movies.length}
      </Button>
      {open && (
        <aside
          ref={input}
          aria-label={label}
          className={styles.more}
          style={panelPosition(bubble, diameter / 2, 300, size)}
          onPointerEnter={onStay}
        >
          <header>
            <strong>{label}</strong>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("close")}
              onClick={onClose}
            >
              <X />
            </Button>
          </header>
          <Command
            label={t("exploreSimilar")}
            filter={(value, search) =>
              names.get(value)?.includes(search.toLocaleLowerCase().trim())
                ? 1
                : 0
            }
          >
            <ItemsSelector
              items={items}
              checkIconStyle={[]}
              emptyText={t("notFound")}
              renderItem={(item) => (
                <>
                  <span className="min-w-0 flex-1 break-words">
                    {item.name}
                    <small className="block text-[var(--ts-fg-secondary)]">
                      {t("overallScore")}{" "}
                      <b className="whitespace-nowrap text-[var(--led)]">
                        {scores.format(item.score)} / 100
                      </b>
                    </small>
                  </span>
                  <Focus aria-label={t("exploreSimilar")} />
                </>
              )}
              onSelect={(item) => onExplore(item.key)}
            />
          </Command>
        </aside>
      )}
    </div>
  );
}

export function ConnectionInfo({
  x,
  y,
  link,
  view,
  size,
}: Point & {
  link: Connection;
  view: ReturnType<typeof projectGalaxy>;
  size: Size;
}) {
  const t = useTranslations("SuperSearch");
  const { active } = useSearch();
  const a = view.projected.get(link.source)?.movie;
  const b = view.projected.get(link.target)?.movie;
  const shared = active.find(
    (item) => item.category + ":" + item.key === link.filter,
  );
  return (
    <aside
      role="tooltip"
      className={styles.connection}
      style={{
        borderColor: link.color,
        ...cornerPosition({ x, y }, size),
      }}
    >
      <strong>
        <i style={{ backgroundColor: link.color }} />
        {shared?.name ?? t("mapBridge")}
      </strong>
      <div>
        {a?.title} ↔ {b?.title}
      </div>
    </aside>
  );
}
