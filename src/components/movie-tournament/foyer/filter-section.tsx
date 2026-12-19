import { useTranslations } from "next-intl";
import { ChevronDown, Minus, Plus, X } from "lucide-react";
import { ItemsSelector } from "@/components/my-custom-ui/items-list-selector";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import type { FilterOption } from "../types";
import cinema from "../cinema/cinema.module.css";
import styles from "./foyer.module.css";

type FilterProps = {
  title: string;
  options: FilterOption[];
  included: string[];
  excluded: string[];
  threshold: number;
  onChange: (included: string[], excluded: string[], threshold: number) => void;
};

/**
 * Keep the counter a fixed height by editing selections and thresholds in
 * the picker. Moving an item to one list removes it from the opposite list.
 * @example
 * <FilterSection title={t("genres")} options={genres} included={included}
 *   excluded={excluded} threshold={100} onChange={updateGenres} />
 */
export function FilterSection({
  title,
  options,
  included,
  excluded,
  threshold,
  onChange,
}: FilterProps) {
  const t = useTranslations("MovieTournament");
  const name = (key: string) =>
    options.find((option) => option.key === key)?.name ?? key;

  return (
    <section className={styles.filterGroup}>
      <h3>{title}</h3>
      {(["include", "exclude"] as const).map((action) => {
        const include = action === "include";
        const Icon = include ? Plus : Minus;
        const selected = include ? included : excluded;
        const label = t("filterSelector", { action: t(action), title });

        function toggle(key: string) {
          const next = selected.includes(key)
            ? selected.filter((item) => item !== key)
            : [...selected, key];
          onChange(
            include ? next : included.filter((item) => item !== key),
            include ? excluded.filter((item) => item !== key) : next,
            threshold,
          );
        }

        return (
          <Popover key={action}>
            <PopoverTrigger asChild>
              <Button
                variant="transparent"
                className={styles.picker}
                aria-label={label}
                aria-description={selected.map(name).join(", ")}
              >
                <Icon aria-hidden />
                <span className="truncate">
                  {selected.length
                    ? name(selected[0])
                    : t("filterSelector", {
                        action: t(action),
                        title: title.toLowerCase(),
                      })}
                </span>
                {selected.length > 1 && <small>+{selected.length - 1}</small>}
                {include && selected.length > 0 && <small>{threshold}%</small>}
                <ChevronDown aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              aria-label={label}
              collisionPadding={12}
              className={`${cinema.overlay} ${styles.pickerMenu}`}
            >
              {selected.length > 0 && (
                <div className="flex max-h-24 flex-wrap gap-1 overflow-y-auto p-2">
                  {selected.map((key) => (
                    <Button
                      key={key}
                      variant="transparent"
                      className={styles.chip}
                      aria-label={t("removeFilter", { name: name(key) })}
                      onClick={() => toggle(key)}
                    >
                      <span className="truncate">{name(key)}</span>
                      <X aria-hidden />
                    </Button>
                  ))}
                </div>
              )}
              {include && selected.length > 0 && (
                <div className={styles.threshold}>
                  <span>{t("matchingThreshold")}</span>
                  <Slider
                    aria-label={t("thresholdLabel", { title })}
                    min={60}
                    max={100}
                    step={20}
                    value={[threshold]}
                    onValueChange={([value]) =>
                      onChange(included, excluded, value)
                    }
                  />
                  <span>{threshold}%</span>
                  <p>{t("thresholdHelp")}</p>
                </div>
              )}
              <Command label={label} className="min-h-32 shrink-0">
                <ItemsSelector
                  items={options}
                  onSelect={(item) => toggle(item.key)}
                  checkIconStyle={selected}
                  emptyText={t("noOptions")}
                  showMovieCount={false}
                />
              </Command>
            </PopoverContent>
          </Popover>
        );
      })}
    </section>
  );
}
