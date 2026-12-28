"use client";

import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import { useTranslations } from "next-intl";
import type { ImperativePanelHandle } from "react-resizable-panels";
import {
  Orbit,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsLeftRight,
  ChevronsRightLeft,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { useMediaQuery } from "@/hooks/use-media-query";
import { CategoryCards, SearchTrigger } from "../categories/category-cards";
import { FilterPicker } from "../categories/filter-picker";
import { Preferences } from "../controls/preferences";
import { QuickFilters } from "../controls/quick-filters";
import { Refine } from "../controls/refine";
import { GalaxyMap } from "../galaxy-map/galaxy-map";
import { ActiveFilters } from "../controls/active-filters";
import { Frame, OrbitGlobe, SearchLoading } from "./instruments";
import { SearchProvider, useSearch } from "./search-context";
import type { Catalog } from "./query";
import styles from "./search.module.css";

const DEFAULT_WIDTH = 20;
type Side = "left" | "right";

function SideContents({ side }: { side: Side }) {
  const { results, active, inGalaxy } = useSearch();
  if (side === "left")
    return (
      <>
        <QuickFilters />
        {(results || inGalaxy) && (
          <>
            <SearchTrigger />
            <CategoryCards compact />
          </>
        )}
      </>
    );
  return (
    <>
      {results ? (
        <Refine
          key={JSON.stringify(active.map((item) => [item.param, item.value]))}
        />
      ) : (
        <Preferences />
      )}
      <OrbitGlobe />
    </>
  );
}

function Center({ children }: PropsWithChildren) {
  const { results, pending, inGalaxy } = useSearch();
  const t = useTranslations("SuperSearch");
  return (
    <section className={styles.center} aria-busy={pending}>
      <Frame />
      {pending && results && <SearchLoading />}
      {inGalaxy ? (
        <GalaxyMap />
      ) : results ? (
        children
      ) : (
        <div className={styles.initial} data-scroll>
          <header>
            <h2 className={styles.heading}>{t("categories")}</h2>
            <SearchTrigger />
          </header>
          <CategoryCards />
        </div>
      )}
    </section>
  );
}

function useSidePanel() {
  const ref = useRef<ImperativePanelHandle>(null);
  const [collapsed, setCollapsed] = useState(false);
  return { ref, collapsed, setCollapsed };
}

function SidePanel({
  side,
  panel,
  title,
}: {
  side: Side;
  panel: ReturnType<typeof useSidePanel>;
  title: string;
}) {
  const { results, setPicker, inGalaxy } = useSearch();
  const t = useTranslations("SuperSearch");
  const left = side === "left";
  const Icon = left ? SlidersHorizontal : Settings;
  const { ref, collapsed, setCollapsed } = panel;
  const Toggle = left !== collapsed ? ChevronLeft : ChevronRight;
  const toggleLabel = t(collapsed ? "expand" : "collapse", { name: title });
  const resetLabel = t("restore", { name: title });
  const toggle = () =>
    collapsed ? ref.current?.expand() : ref.current?.collapse();

  return (
    <ResizablePanel
      ref={ref}
      id={side}
      defaultSize={DEFAULT_WIDTH}
      minSize={16}
      maxSize={34}
      collapsible
      collapsedSize={5}
      onCollapse={() => setCollapsed(true)}
      onExpand={() => setCollapsed(false)}
    >
      <aside
        className={styles.side}
        data-collapsed={collapsed}
        data-results={results || inGalaxy}
        aria-label={title}
      >
        <Frame />
        <header>
          {collapsed ? (
            <Button
              variant="ghost"
              className={styles.icon}
              aria-label={title}
              title={title}
              onClick={toggle}
            >
              <Icon />
            </Button>
          ) : (
            <h2 className={styles.heading}>
              <Icon />
              {title}
            </h2>
          )}
          <Button
            variant="ghost"
            className={styles.icon}
            aria-label={resetLabel}
            title={resetLabel}
            onClick={() => ref.current?.resize(DEFAULT_WIDTH)}
          >
            <RotateCcw />
          </Button>
          <Button
            variant="ghost"
            className={styles.icon}
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={toggle}
          >
            <Toggle />
          </Button>
        </header>
        {collapsed ? (
          left &&
          (results || inGalaxy) && (
            <div className={styles.rail}>
              <Button
                variant="ghost"
                className={styles.icon}
                aria-label={t("searchValues")}
                title={t("searchValues")}
                onClick={() => setPicker("all")}
              >
                <Search />
              </Button>
              <CategoryCards rail />
            </div>
          )
        ) : (
          <div className={styles.sideBody} data-scroll>
            <SideContents side={side} />
          </div>
        )}
      </aside>
    </ResizablePanel>
  );
}

function ConsoleLayout({ children }: PropsWithChildren) {
  const t = useTranslations("SuperSearch");
  const { results, picker, setPicker, inGalaxy, toggleGalaxy, pending } =
    useSearch();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const left = useSidePanel();
  const right = useSidePanel();
  const [mobile, setMobile] = useState<Side | null>(null);
  const [compact, setCompact] = useState(false);
  const title = {
    left: t(results || inGalaxy ? "filters" : "quick"),
    right: t(results ? "refine" : "preferences"),
  };
  const collapsed = desktop ? left.collapsed && right.collapsed : compact;
  const masterLabel = t(collapsed ? "expandBoth" : "collapseBoth");

  useEffect(() => {
    if (picker || desktop) setMobile(null);
  }, [picker, desktop]);

  function toggleBoth() {
    if (!desktop) {
      setCompact(!compact);
      return;
    }
    for (const panel of [left, right]) {
      if (collapsed) panel.ref.current?.expand();
      else panel.ref.current?.collapse();
    }
  }

  return (
    <div className={`${styles.theme} ${styles.console}`}>
      <header className={styles.title}>
        <h1>{t("title")}</h1>
        <Button
          variant="ghost"
          className={`${styles.control} ${styles.galaxyButton}`}
          data-lit
          aria-pressed={inGalaxy}
          disabled={pending}
          onClick={() => {
            setMobile(null);
            toggleGalaxy();
          }}
        >
          {inGalaxy ? <ArrowLeft /> : <Orbit />}
          {t(inGalaxy ? "exitGalaxy" : "galaxyMap")}
        </Button>
        {!inGalaxy && (
          <Button
            variant="ghost"
            className={styles.master}
            title={masterLabel}
            aria-label={masterLabel}
            onClick={toggleBoth}
          >
            {collapsed ? <ChevronsLeftRight /> : <ChevronsRightLeft />}
          </Button>
        )}
      </header>
      {desktop ? (
        <ResizablePanelGroup
          direction="horizontal"
          key={inGalaxy ? "galaxy" : "search"}
          autoSaveId={inGalaxy ? "galaxy-map" : "super-search-console"}
          className={styles.panels}
        >
          <SidePanel side="left" panel={left} title={title.left} />
          <ResizableHandle className={styles.handle} aria-label={title.left} />
          <ResizablePanel
            defaultSize={100 - DEFAULT_WIDTH * (inGalaxy ? 1 : 2)}
            minSize={36}
            id="center"
          >
            <Center>{children}</Center>
          </ResizablePanel>
          {!inGalaxy && (
            <ResizableHandle
              className={styles.handle}
              aria-label={title.right}
            />
          )}
          {!inGalaxy && (
            <SidePanel side="right" panel={right} title={title.right} />
          )}
        </ResizablePanelGroup>
      ) : (
        <>
          <div className={styles.mobileBar}>
            <Button
              variant="ghost"
              className={styles.control}
              aria-label={title.left}
              onClick={() => setMobile("left")}
            >
              <SlidersHorizontal />
              {(!compact || inGalaxy) && title.left}
            </Button>
            {(results || inGalaxy) && (
              <Button
                variant="ghost"
                className={styles.control}
                aria-label={t("searchValues")}
                onClick={() => setPicker("all")}
              >
                <Search />
              </Button>
            )}
            {!inGalaxy && (
              <Button
                variant="ghost"
                className={styles.control}
                aria-label={title.right}
                onClick={() => setMobile("right")}
              >
                <Settings />
                {!compact && title.right}
              </Button>
            )}
          </div>
          <Center>{children}</Center>
          <Dialog
            open={!!mobile}
            onOpenChange={(open) => !open && setMobile(null)}
          >
            {mobile && (
              <DialogContent
                className={`${styles.theme} ${styles.mobilePanel}`}
                closeLabel={t("close")}
                aria-describedby={undefined}
              >
                <DialogTitle className={styles.heading}>
                  {title[mobile]}
                </DialogTitle>
                <div className={styles.sideBody} data-scroll>
                  <SideContents side={mobile} />
                </div>
              </DialogContent>
            )}
          </Dialog>
        </>
      )}
      <ActiveFilters />
      <FilterPicker />
    </div>
  );
}

export function SearchConsole({
  catalog,
  children,
}: PropsWithChildren<{ catalog: Catalog }>) {
  return (
    <SearchProvider catalog={catalog}>
      <ConsoleLayout>{children}</ConsoleLayout>
    </SearchProvider>
  );
}
