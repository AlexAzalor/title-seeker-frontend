import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Ban,
  Check,
  ChevronRight,
  Eraser,
  Info,
  Plus,
  Search,
} from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { AVATAR_URL } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Portal as TooltipPortal } from "@radix-ui/react-tooltip";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ViewSwitcher } from "../controls/preferences";
import { Command } from "@/components/ui/command";
import { Dialog, DialogClose } from "@/components/ui/dialog";
import { CenteredModalContent } from "@/components/my-custom-ui/centered-modal/centered-modal";
import {
  ItemsSelector,
  type ItemFields,
} from "@/components/my-custom-ui/items-list-selector";
import type { FilterEnum, PersonFilterOut } from "@/orval_api/model";
import { Slider } from "@/components/ui/slider";
import { extractValues } from "@/lib/utils";
import { supportsRange, type Selection, toggleValue } from "../console/query";
import { useSearch } from "../console/search-context";
import { icons, useCategoryName } from "./category-icons";
import styles from "../console/search.module.css";

type Option = ItemFields &
  Pick<PersonFilterOut, "avatar"> & { category: FilterEnum; value: string };
const BATCH = 60;

export function FilterPicker() {
  const [preferredView, setView] = useState<"list" | "grid">("list");
  const { picker, setPicker } = useSearch();
  const mobile = useMediaQuery("(max-width: 639px)");
  const people =
    picker === "actor" || picker === "director" || picker === "character";
  const fixedView = mobile ? "list" : people ? "grid" : undefined;

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        document.querySelector('[role="dialog"]') ||
        (event.target instanceof HTMLElement &&
          event.target.closest("input, textarea, [contenteditable]"))
      )
        return;
      event.preventDefault();
      setPicker("all");
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [setPicker]);

  return (
    <Dialog open={!!picker} onOpenChange={(open) => !open && setPicker(null)}>
      {picker && (
        <TooltipProvider delayDuration={200}>
          <PickerContent
            scope={picker}
            view={fixedView ?? preferredView}
            setView={fixedView ? undefined : setView}
          />
        </TooltipProvider>
      )}
    </Dialog>
  );
}

/**
 * Match the entire bilingual catalog before limiting the rendered commands.
 * Composite keys distinguish people and values present in several categories.
 * @example <PickerContent scope="all" view={view} setView={setView} />
 */
function PickerContent({
  scope,
  view,
  setView,
}: {
  scope: FilterEnum | "all";
  view: "list" | "grid";
  setView?: (view: "list" | "grid") => void;
}) {
  const { catalog, order, active, change, results, inGalaxy } = useSearch();
  const [hasChanges, setHasChanges] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(BATCH);
  const t = useTranslations();
  const name = useCategoryName();
  const Icon = scope === "all" ? Search : icons[scope];
  const heading = scope === "all" ? t("SuperSearch.searchValues") : name(scope);
  const picked = active.filter(
    (item) => item.category && (scope === "all" || item.category === scope),
  );
  const ranges = inGalaxy
    ? picked.filter(
        (item) =>
          !item.excluded && item.category && supportsRange(item.category),
      )
    : [];
  const selected = picked.map((item) => `${item.category}:${item.key}`);
  const options = useMemo(() => {
    const values: Option[] = [];
    const search = query.trim().toLocaleLowerCase();
    for (const category of scope === "all" ? order : [scope]) {
      for (const item of catalog[category]) {
        if (
          search &&
          ![item.name, item.another_lang_name, item.key].some((text) =>
            text?.toLocaleLowerCase().includes(search),
          )
        )
          continue;
        values.push({
          ...item,
          category,
          key: `${category}:${item.key}`,
          value: item.key,
        });
      }
    }
    if (scope === "all")
      values.sort((a, b) => (b.movie_count ?? 0) - (a.movie_count ?? 0));
    return values;
  }, [scope, order, catalog, query]);

  function clearPicked() {
    change((next) => {
      for (const { param, value } of picked) next.delete(param, value);
    });
    setHasChanges(true);
  }

  function select(item: Option, exclude = false) {
    change((next) =>
      toggleValue(next, catalog, item.category, item.value, exclude),
    );
    setHasChanges(true);
  }

  return (
    <CenteredModalContent
      className={`${styles.theme} ${styles.picker}`}
      data-category={scope}
      data-view={view}
      closeLabel={t("SuperSearch.close")}
      title={
        <>
          <Icon />
          {heading}
        </>
      }
      titleClassName={styles.heading}
    >
      {ranges.length > 0 && (
        <div className={styles.galaxyRanges} data-scroll>
          {ranges.map((item) => (
            <GalaxyRange
              item={item}
              key={item.param + ":" + item.key}
              onCommit={() => setHasChanges(true)}
            />
          ))}
        </div>
      )}
      <Command shouldFilter={false} label={heading}>
        <ItemsSelector
          inputActions={
            setView && <ViewSwitcher view={view} onChange={setView} compact />
          }
          items={options.slice(0, limit)}
          checkIconStyle={selected}
          emptyText={t("Filters.filterNotFound")}
          onSearchChange={(value) => {
            setQuery(value);
            setLimit(BATCH);
          }}
          onSelect={(item) => select(item)}
          renderItem={(item) => {
            const description =
              item.description?.trim() || t("MovieTournament.noDescription");
            const CategoryIcon = icons[item.category];
            const current = picked.find(
              (entry) =>
                entry.category === item.category && entry.key === item.value,
            );
            return (
              <div className={styles.option} data-category={item.category}>
                {view === "grid" &&
                (item.category === "actor" || item.category === "director") ? (
                  <Avatar className="size-14">
                    {item.avatar && AVATAR_URL && (
                      <AvatarImage
                        src={`${AVATAR_URL}/${item.category}s/${item.avatar}`}
                        alt=""
                        className="object-cover object-top"
                      />
                    )}
                    <AvatarFallback className="bg-ts-surface-inset text-[var(--accent)]">
                      <CategoryIcon />
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <CategoryIcon />
                )}
                <span className={styles.optionDetails}>
                  <strong>{item.name}</strong>
                  <small>
                    {name(item.category)}{" "}
                    {item.movie_count !== undefined && (
                      <b>{item.movie_count}</b>
                    )}
                  </small>
                  {view === "list" && (
                    <span
                      className="text-ts-fg-secondary truncate text-sm"
                      title={description}
                    >
                      {description}
                    </span>
                  )}
                </span>
                {view === "grid" && (
                  <FilterInfo name={item.name} description={description} />
                )}
                <div className={styles.optionActions}>
                  {[false, true].map((exclude) => {
                    const label = t(
                      exclude ? "SuperSearch.exclude" : "SuperSearch.include",
                    );
                    return (
                      <Button
                        key={label}
                        variant="ghost"
                        data-danger={exclude || undefined}
                        aria-pressed={current?.excluded === exclude}
                        aria-label={`${label} · ${item.name}`}
                        className={styles.control}
                        onKeyDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          select(item, exclude);
                        }}
                      >
                        {current?.excluded === exclude ? (
                          <Check />
                        ) : exclude ? (
                          <Ban />
                        ) : (
                          <Plus />
                        )}
                        <span>{label}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            );
          }}
          footer={
            options.length > limit && (
              <Button
                variant="ghost"
                className={styles.control}
                onKeyDown={(event) => event.stopPropagation()}
                onClick={() => setLimit(limit + BATCH)}
              >
                {t("SuperSearch.showMore", {
                  count: Math.min(BATCH, options.length - limit),
                })}
              </Button>
            )
          }
        />
      </Command>
      <Button
        variant="ghost"
        className={`${styles.control} self-end`}
        data-danger
        disabled={!picked.length}
        onClick={clearPicked}
      >
        <Eraser />
        {t("SuperSearch.clearPicked")}
      </Button>
      {hasChanges && (
        <DialogClose asChild>
          <Button variant="ghost" className={styles.pickerDone}>
            <ChevronRight />
            {t(results ? "SuperSearch.viewResults" : "SuperSearch.done")}
          </Button>
        </DialogClose>
      )}
    </CenteredModalContent>
  );
}

/**
 * Keep taps and keyboard activation inside the tooltip so cmdk doesn't
 * select the filter. Portal the description outside the scrolling list.
 * @example <FilterInfo name={item.name} description={description} />
 */
function FilterInfo({
  name,
  description,
}: {
  name: string;
  description: string;
}) {
  const t = useTranslations("SuperSearch");
  const [open, setOpen] = useState(false);
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("filterDescription", { name })}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            event.preventDefault();
            setOpen(true);
          }}
        >
          <Info />
        </Button>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          collisionPadding={12}
          className="bg-ts-surface-elevated pointer-events-auto max-h-[var(--radix-tooltip-content-available-height)] max-w-[min(24rem,90vw)] overflow-y-auto [overflow-wrap:anywhere]"
          onClick={(event) => event.stopPropagation()}
        >
          {description}
        </TooltipContent>
      </TooltipPortal>
    </Tooltip>
  );
}

function GalaxyRange({
  item,
  onCommit,
}: {
  item: Selection;
  onCommit: () => void;
}) {
  const { change } = useSearch();
  const [range, setRange] = useState(() => extractValues(item.value));
  return (
    <section data-category={item.category}>
      <strong>{item.name}</strong>
      <output>{range.join(" – ")}%</output>
      <Slider
        range
        min={10}
        max={100}
        step={10}
        minStepsBetweenThumbs={1}
        aria-label={item.name}
        className={styles.slider}
        value={range}
        onValueChange={setRange}
        onValueCommit={(values) => {
          change((next) => {
            next.delete(item.param, item.value);
            next.append(item.param, `${item.key}(${values.join()})`);
          });
          onCommit();
        }}
      />
    </section>
  );
}
