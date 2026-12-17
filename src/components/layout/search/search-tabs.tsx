import { useTranslations } from "next-intl";
import {
  Clapperboard,
  Film,
  Gamepad2,
  LockKeyhole,
  Origami,
  Tv,
  User,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SupportedSearchType } from "@/hooks/use-search-logic";
import { SearchType } from "@/orval_api/model";
import styles from "./search.module.css";

const categories = [
  { key: SearchType.movies, Icon: Film, label: "HomePage.navigation.movies" },
  { key: SearchType.actors, Icon: User, label: "Filters.actor" },
  { key: SearchType.directors, Icon: Clapperboard, label: "Filters.director" },
  { key: SearchType.characters, Icon: Users, label: "Filters.character" },
] as const;

const lockedCategories = [
  { key: SearchType.tvseries, Icon: Tv },
  { key: SearchType.anime, Icon: Origami },
  { key: SearchType.games, Icon: Gamepad2 },
] as const;

type Props = {
  tab: SupportedSearchType;
  onChange: (tab: SupportedSearchType) => void;
};

export function SearchTabs({ tab, onChange }: Props) {
  const t = useTranslations();

  return (
    <div className={styles.sidebar}>
      <div className={styles.categories}>
        {categories.map(({ key, Icon, label }) => (
          <Button
            key={key}
            variant="ghost"
            className={styles.category}
            aria-pressed={tab === key}
            onClick={() => onChange(key)}
          >
            <Icon />
            {t(label)}
          </Button>
        ))}
      </div>
      <div className={styles.locked}>
        {lockedCategories.map(({ key, Icon }) => (
          <Button
            key={key}
            variant="ghost"
            className={styles.category}
            disabled
          >
            <Icon className="hidden md:block" />
            {t(`HomePage.navigation.${key}`)}
            <LockKeyhole className="md:ml-auto" />
          </Button>
        ))}
      </div>
    </div>
  );
}
