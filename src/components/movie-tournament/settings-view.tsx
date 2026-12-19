"use client";

import { useTranslations } from "next-intl";
import {
  ArrowRight,
  Ban,
  Check,
  CircleAlert,
  Loader2,
  RotateCw,
  SlidersHorizontal,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import {
  bracketSizes,
  collectionTypes,
  type FilterOption,
  type PopularOption,
  type Settings,
} from "./types";
import type { MovieDetailOut } from "@/orval_api/model";
import { FilterSection } from "./foyer/filter-section";
import { Showcases } from "./foyer/showcases";
import { ServiceBell } from "./foyer/service-bell/service-bell";
import cinema from "./cinema/cinema.module.css";
import styles from "./foyer/foyer.module.css";

type Props = {
  settings: Settings;
  setSettings: (settings: Settings) => void;
  posterUrl?: string;
  movies?: MovieDetailOut[];
  genres: FilterOption[];
  specifications: FilterOption[];
  popular: PopularOption[];
  universes: FilterOption[];
  universesLoading?: boolean;
  universesError?: boolean;
  retryUniverses?: () => void;
  optionsLoading: boolean;
  optionsError: boolean;
  popularError?: boolean;
  retryOptions: () => void;
  retryPopular?: () => void;
  availability: { loading: boolean; total: number | null; error: boolean };
  retryAvailability: () => void;
  randomize: () => void;
  reset: () => void;
  start: () => void;
};

function Tournament({ settings, setSettings }: Props) {
  const t = useTranslations("MovieTournament");
  const home = useTranslations("HomePage");
  return (
    <>
      <fieldset className={styles.bracket}>
        <legend>{t("size")}</legend>
        <div className={styles.sizes}>
          {bracketSizes.map((size) => (
            <Button
              key={size}
              variant="transparent"
              aria-label={home("movieCount", { count: size })}
              aria-pressed={settings.size === size}
              onClick={() => setSettings({ ...settings, size })}
              className={settings.size === size ? cinema.gold : undefined}
            >
              {size}
            </Button>
          ))}
        </div>
        <p>
          {t("summary", {
            rounds: Math.log2(settings.size),
            duels: settings.size - 1,
          })}
        </p>
      </fieldset>
      <fieldset className={styles.collection}>
        <legend>{t("collectionType")}</legend>
        {collectionTypes.map((value) => (
          <Button
            key={value ?? "all"}
            variant="transparent"
            aria-pressed={settings.collection_type === value}
            title={t(`${value ?? "all"}Help`)}
            onClick={() => setSettings({ ...settings, collection_type: value })}
          >
            {t(value ?? "all")}
          </Button>
        ))}
      </fieldset>
    </>
  );
}

function Retry({ message, retry }: { message: string; retry?: () => void }) {
  const t = useTranslations("MovieTournament");
  return (
    <div role="alert" className={styles.error}>
      {message}{" "}
      <Button variant="link" onClick={retry}>
        {t("retry")}
      </Button>
    </div>
  );
}

function Filters({ settings, setSettings, ...props }: Props) {
  const t = useTranslations("MovieTournament");
  const searchT = useTranslations("SuperSearch");
  return (
    <>
      {props.optionsLoading ? (
        <p role="status">{t("loadingOptions")}</p>
      ) : props.optionsError ? (
        <Retry message={t("optionsError")} retry={props.retryOptions} />
      ) : (
        <>
          <FilterSection
            title={t("genres")}
            options={props.genres}
            included={settings.include_genres}
            excluded={settings.exclude_genres}
            threshold={settings.genre_threshold}
            onChange={(include_genres, exclude_genres, genre_threshold) =>
              setSettings({
                ...settings,
                include_genres,
                exclude_genres,
                genre_threshold,
              })
            }
          />
          <FilterSection
            title={t("specifications")}
            options={props.specifications}
            included={settings.include_specifications}
            excluded={settings.exclude_specifications}
            threshold={settings.specification_threshold}
            onChange={(
              include_specifications,
              exclude_specifications,
              specification_threshold,
            ) =>
              setSettings({
                ...settings,
                include_specifications,
                exclude_specifications,
                specification_threshold,
              })
            }
          />
        </>
      )}
      <label title={searchT("exactMatchTooltip")}>
        <Checkbox
          checked={settings.exact_match}
          onCheckedChange={(checked) =>
            setSettings({ ...settings, exact_match: checked === true })
          }
        />
        {searchT("exactMatch")}
      </label>
    </>
  );
}

function Exclusions({ settings, setSettings, ...props }: Props) {
  const t = useTranslations("MovieTournament");
  return (
    <>
      {(["exclude_movies", "exclude_shared_universes"] as const).map(
        (field) => {
          const movies = field === "exclude_movies";
          const options = movies ? props.popular : props.universes;
          const error = movies ? props.popularError : props.universesError;
          const selected = settings[field];
          return (
            <section key={field} className={styles.exclusions}>
              <h3 title={t(movies ? "popularHelp" : "excludeUniversesHelp")}>
                {t(movies ? "popular" : "excludeUniverses")}
              </h3>
              {!movies && props.universesLoading ? (
                <p role="status">{t("universesLoading")}</p>
              ) : error ? (
                <Retry
                  message={t(movies ? "popularError" : "universesError")}
                  retry={movies ? props.retryPopular : props.retryUniverses}
                />
              ) : options.length === 0 ? (
                <p>
                  {t(movies ? "popularUnavailable" : "universesUnavailable")}
                </p>
              ) : (
                options.map((item) => (
                  <label key={item.key}>
                    <Checkbox
                      checked={selected.includes(item.key)}
                      onCheckedChange={(checked) =>
                        setSettings({
                          ...settings,
                          [field]:
                            checked === true
                              ? [...selected, item.key]
                              : selected.filter((key) => key !== item.key),
                        })
                      }
                    />
                    {item.name}
                  </label>
                ))
              )}
            </section>
          );
        },
      )}
    </>
  );
}

function CounterActions(props: Props & { compact: boolean }) {
  const t = useTranslations("MovieTournament");
  const { availability, settings } = props;
  const enough =
    availability.total !== null && availability.total >= settings.size;
  const ready =
    !props.optionsLoading &&
    !props.optionsError &&
    !availability.loading &&
    !availability.error &&
    enough;
  return (
    <div data-testid="tournament-availability-panel" className={styles.actions}>
      <div aria-live="polite" className={styles.availability}>
        {props.compact && props.optionsError ? (
          <Retry message={t("optionsError")} retry={props.retryOptions} />
        ) : availability.loading ? (
          <>
            <Loader2
              className="animate-spin motion-reduce:animate-none"
              aria-hidden
            />
            <span>{t("checking")}</span>
          </>
        ) : availability.error ? (
          <Retry
            message={t("availabilityError")}
            retry={props.retryAvailability}
          />
        ) : availability.total !== null ? (
          <>
            {enough ? <Check aria-hidden /> : <CircleAlert aria-hidden />}
            <div>
              <span>{t("available", { count: availability.total })}</span>
              <p className={enough ? "sr-only" : styles.error}>
                {t(enough ? "ready" : "notEnough", { count: settings.size })}
              </p>
            </div>
          </>
        ) : null}
      </div>
      <Button
        variant="transparent"
        className={styles.reset}
        onClick={props.reset}
        aria-label={t("resetSettings")}
      >
        <RotateCw aria-hidden /> <span>{t("resetSettings")}</span>
      </Button>
      <Button
        variant="transparent"
        className={cn(cinema.gold, styles.start)}
        disabled={!ready}
        onClick={props.start}
      >
        {t("start")} <ArrowRight aria-hidden />
      </Button>
    </div>
  );
}

const sections = [
  { key: "tournament", Icon: Trophy, Content: Tournament },
  { key: "filters", Icon: SlidersHorizontal, Content: Filters },
  { key: "exclusions", Icon: Ban, Content: Exclusions },
] as const;

/**
 * Align live controls with the foyer artwork. Compact screens use the same
 * sections as tabs, keeping the actions mounted while switching sections.
 * @example <SettingsView {...settingsProps} />
 */
export function SettingsView(props: Props) {
  const t = useTranslations("MovieTournament");
  const searchT = useTranslations("SuperSearch");
  const mobile = useMediaQuery("(max-width: 767px), (max-height: 519px)");
  const columns = sections.map(({ key, Icon, Content }) => ({
    key,
    Content,
    heading: (
      <>
        <Icon aria-hidden />
        <span>{key === "filters" ? searchT("filters") : t(key)}</span>
      </>
    ),
  }));

  return (
    <div className={styles.foyer}>
      <div className={styles.scene}>
        <h1 className={styles.marquee}>{t("title")}</h1>
        <p className="sr-only">{t("intro")}</p>
        {!mobile && (
          <Showcases movies={props.movies} posterUrl={props.posterUrl} />
        )}
        <div className={styles.board}>
          {mobile ? (
            <Tabs defaultValue="tournament" className={styles.tabs}>
              <TabsList className={styles.tabList}>
                {columns.map(({ key, heading }) => (
                  <TabsTrigger key={key} value={key}>
                    {heading}
                  </TabsTrigger>
                ))}
              </TabsList>
              {columns.map(({ key, Content }) => (
                <TabsContent className={styles.column} key={key} value={key}>
                  <Content {...props} />
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className={styles.columns}>
              {columns.map(({ key, Content, heading }) => (
                <section className={styles.column} key={key}>
                  <h2>{heading}</h2>
                  <Content {...props} />
                </section>
              ))}
            </div>
          )}
          <CounterActions {...props} compact={mobile} />
        </div>
        <ServiceBell onRing={props.randomize} />
      </div>
    </div>
  );
}
