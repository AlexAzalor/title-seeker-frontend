import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Maximize, Minus, Film, Plus, RotateCcw, Scan, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Legend, MovieInfo, MoreMovies, ConnectionInfo } from "./map-details";
import type {
  GalaxyMapIn,
  GalaxyMapOut,
  GalaxyMapEdge,
} from "@/orval_api/model";
import { useSearch } from "../console/search-context";
import controls from "../console/search.module.css";
import { config } from "./config";
import { layoutGalaxy, projectGalaxy, filterColors, linksFor } from "./layout";
import type { Connection, Point } from "./layout";
import { createRenderer } from "./renderer";
import { useGalaxyData, useSimilar } from "./use-galaxy-data";
import { useMapCamera } from "./use-map-camera";
import styles from "./galaxy-map.module.css";

type FocusState = { key: string; edges: GalaxyMapEdge[] };

/**
 * Re-layout only on a changed dataset or explicit exploration. Hovering fetches
 * one optional vector and repaints without moving any stars. @example <Sky data={map} query={filters}/>
 */
function Sky({ data, query }: { data: GalaxyMapOut; query: GalaxyMapIn }) {
  const t = useTranslations("SuperSearch");
  const retryText = useTranslations("MovieTournament");
  const locale = useLocale();
  const map = useMapCamera();
  const { size, camera } = map;
  const [focus, setFocus] = useState<FocusState>();
  const [exploring, explore] = useState<string>();
  const [hover, inspect] = useState<string>();
  const [pinned, pin] = useState(false);
  const [more, setMore] = useState<string>();
  const compact = size.width > 0 && size.width < config.compactWidth;
  const colors = useMemo(
    () =>
      filterColors(
        (query.filters ?? [])
          .filter((f) => !f.excluded)
          .map((f) => f.kind + ":" + f.key),
      ),
    [query],
  );
  const enabled = (query.filters?.filter((f) => !f.excluded).length ?? 0) >= 2;
  const requested =
    exploring ?? (enabled && hover !== focus?.key ? hover : undefined);
  const similar = useSimilar(query, requested, !!exploring);
  const galaxy = useMemo(
    () =>
      layoutGalaxy(
        data.nodes,
        focus?.key,
        focus?.edges ?? data.edges,
        compact,
        colors,
      ),
    [data, focus, compact, colors],
  );
  const view = useMemo(
    () => projectGalaxy(galaxy, size, camera),
    [galaxy, size, camera],
  );
  const [line, setLine] = useState<
    Point & { link: Connection; view: typeof view }
  >();
  const selected = map.dragging ? undefined : (hover ?? focus?.key);
  const star = hover && !map.dragging ? view.visible.get(hover) : undefined;
  const links = useMemo(() => {
    const edges =
      selected && selected === focus?.key
        ? focus!.edges
        : selected === requested && similar.edges
          ? similar.edges
          : data.edges;
    return linksFor(galaxy, edges, selected);
  }, [galaxy, selected, focus, requested, similar.edges, data]);
  const highlighted =
    line?.view === view &&
    !star &&
    !map.dragging &&
    !more &&
    links.includes(line.link)
      ? line
      : undefined;
  const anchor = focus && data.nodes.find((n) => n.key === focus.key);
  const hint = useId();
  const energy = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createRenderer> | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  function stay() {
    clearTimeout(timeout.current);
    timeout.current = undefined;
  }
  function close() {
    stay();
    setLine(undefined);
    setMore(undefined);
    pin(false);
    inspect(undefined);
  }
  function leave() {
    stay();
    if (!pinned) timeout.current = setTimeout(close, config.dismissDelay);
  }
  function exploreMovie(key: string) {
    close();
    map.reset();
    explore(key);
  }
  function reset() {
    close();
    explore(undefined);
    setFocus(undefined);
    map.reset();
  }
  useEffect(() => {
    const el = canvas.current!;
    if (!el.getContext("2d")) return;
    renderer.current = createRenderer(el, energy.current!);
    return () => {
      renderer.current?.dispose();
      renderer.current = null;
      clearTimeout(timeout.current);
    };
  }, []);
  useEffect(() => {
    if (size.width && size.height)
      renderer.current?.paint({
        size,
        view,
        links,
        selected,
        highlighted: highlighted?.link,
        locale,
      });
  }, [size, view, links, selected, highlighted, locale]);
  useEffect(() => {
    if (!exploring || !similar.edges) return;
    setFocus({ key: exploring, edges: similar.edges });
    explore(undefined);
  }, [exploring, similar.edges]);

  function hit(e: React.MouseEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    let nearest: string | undefined;
    let best = Infinity;
    for (const [key, s] of view.visible) {
      const d = Math.hypot(
        s.x - (e.clientX - rect.left),
        s.y - (e.clientY - rect.top),
      );
      if (d < best && d <= Math.max(config.lod.hitRadius, s.radius + 3)) {
        best = d;
        nearest = key;
      }
    }
    return nearest;
  }
  function inspectLine(e: React.MouseEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    const link = renderer.current?.connectionAt(x, y);
    if (link !== line?.link || (link && line?.view !== view))
      setLine(link ? { link, x, y, view } : undefined);
  }
  function cycle(delta: number) {
    const i = galaxy.stars.findIndex((s) => s.movie.key === hover);
    const count = galaxy.stars.length;
    const s = galaxy.stars[i === -1 ? 0 : (i + delta + count) % count];
    close();
    pin(true);
    inspect(s.movie.key);
    const point = view.projected.get(s.movie.key)!;
    if (
      point.x < point.radius ||
      point.x > size.width - point.radius ||
      point.y < point.radius ||
      point.y > size.height - point.radius
    )
      map.flyTo(
        camera.zoom,
        camera.x + size.width / 2 - point.x,
        camera.y + size.height / 2 - point.y,
      );
  }
  return (
    <>
      <header className={styles.toolbar}>
        <h2 className={controls.heading}>
          <Film />
          {t("galaxyMap")} <b className={controls.count}>{data.nodes.length}</b>
        </h2>
        {anchor ? (
          <Button
            variant="ghost"
            className={controls.control}
            data-lit
            onClick={reset}
          >
            <RotateCcw />
            {t("resetFocus")}
          </Button>
        ) : (
          <Button
            variant="ghost"
            className={controls.control}
            data-lit
            onClick={() => {
              close();
              const overview = projectGalaxy(galaxy, size, {
                x: 0,
                y: 0,
                zoom: 1,
              });
              const main = overview.projected.get(galaxy.stars[0].movie.key)!;
              const zoom = Math.min(
                3,
                Math.max(
                  1.35,
                  (Math.min(size.width, size.height) * 0.34) / main.radius,
                ),
              );
              map.flyTo(
                zoom,
                (size.width / 2 - main.x) * zoom,
                ((size.height - (compact ? 52 : 0)) / 2 - main.y) * zoom,
              );
            }}
          >
            <Scan />
            {t("exploreCore")} <b>{galaxy.coreCount}</b>
          </Button>
        )}
        <Legend colors={colors} />
      </header>
      <div className={styles.space}>
        <div
          className={styles.viewport}
          ref={map.viewport}
          role="region"
          tabIndex={0}
          aria-label={t("galaxyMap")}
          aria-describedby={hint}
          data-dragging={map.dragging}
          data-hit={!!star || !!highlighted}
          {...map.handlers}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (hover || more || highlighted) close();
              else reset();
              return;
            }
            if (e.key === "Enter" || e.key === "[" || e.key === "]") {
              e.preventDefault();
              cycle(e.key === "[" ? -1 : 1);
              return;
            }
            map.handlers.onKeyDown(e);
          }}
          onPointerMove={(e) => {
            map.handlers.onPointerMove(e);
            if (map.dragging && (hover || more)) close();
            if (e.buttons || e.pointerType === "touch" || pinned || more)
              return;
            const key = hit(e);
            if (key) {
              stay();
              setLine(undefined);
              inspect(key);
            } else {
              stay();
              inspect(undefined);
              inspectLine(e);
            }
          }}
          onPointerLeave={leave}
          onClick={(e) => {
            if (e.defaultPrevented) return;
            const key = hit(e);
            close();
            if (key && (!pinned || key !== hover)) {
              pin(true);
              inspect(key);
            } else if (!key) inspectLine(e);
          }}
        >
          <span id={hint} className="sr-only">
            {t("mapHint")}
          </span>
          <canvas ref={energy} aria-hidden />
          <canvas ref={canvas} aria-hidden />
        </div>
        {highlighted && <ConnectionInfo {...highlighted} size={size} />}
        {view.bubbles.map((bubble) => (
          <MoreMovies
            key={bubble.source}
            bubble={bubble}
            size={size}
            open={more === bubble.source}
            onOpen={() => {
              close();
              setMore(bubble.source);
            }}
            onStay={stay}
            onLeave={leave}
            onClose={close}
            onExplore={exploreMovie}
          />
        ))}
        {anchor && !star && !highlighted && (
          <strong className={styles.anchor}>
            {t("similarityTo", { title: anchor.title })}
          </strong>
        )}
        {exploring && (
          <div className={styles.pending} role="status">
            {similar.error ? (
              <>
                {t("graphError")}
                <Button variant="ghost" onClick={similar.retry}>
                  {retryText("retry")}
                </Button>
              </>
            ) : (
              t("scanning")
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => explore(undefined)}
              aria-label={t("close")}
            >
              <X />
            </Button>
          </div>
        )}
        {star && (
          <MovieInfo
            star={star}
            colors={colors}
            {...size}
            anchor={anchor?.title}
            similarity={
              star.movie.key === focus?.key
                ? 100
                : galaxy.similarity.get(star.movie.key)
            }
            pinned={pinned}
            onClose={close}
            onExplore={() => exploreMovie(star.movie.key)}
          />
        )}
        <div className={styles.tools}>
          {(
            [
              ["zoomOut", Minus, map.zoomOut, map.atMin],
              ["zoomIn", Plus, map.zoomIn, map.atMax],
              ["fitGalaxy", Maximize, map.reset, false],
            ] as const
          ).map(([label, Icon, action, disabled]) => (
            <Button
              key={label}
              variant="ghost"
              className={controls.control}
              title={t(label)}
              aria-label={t(label)}
              disabled={disabled}
              onClick={() => {
                close();
                action();
              }}
            >
              <Icon />
            </Button>
          ))}
        </div>
      </div>
    </>
  );
}

export function GalaxyMap() {
  const { active } = useSearch();
  const { data, query, error, retry } = useGalaxyData(active);
  const t = useTranslations("SuperSearch");
  const retryLabel = useTranslations("MovieTournament");
  if (data?.nodes.length) return <Sky data={data} query={query} />;
  return (
    <>
      <header className={styles.toolbar}>
        <h2 className={controls.heading}>
          <Film />
          {t("galaxyMap")}
        </h2>
        <Legend />
      </header>
      <div className={styles.empty} role="status">
        {!active.length ? (
          t("emptyGalaxy")
        ) : error ? (
          <>
            {t("graphError")}
            <Button className={controls.control} onClick={retry}>
              {retryLabel("retry")}
            </Button>
          </>
        ) : data ? (
          <>
            <strong>{t("notFound")}</strong>
            {t("broaden")}
          </>
        ) : (
          t("scanning")
        )}
      </div>
    </>
  );
}
