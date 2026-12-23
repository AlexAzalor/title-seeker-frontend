import { useTranslations } from "next-intl";
import {
  Activity,
  Clapperboard,
  Layers,
  Settings,
  Tag,
  Timer,
  Users,
  Drama,
} from "lucide-react";
import type { FilterEnum } from "@/orval_api/model";

function DirectorChair() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 2v10m16-10v10M4 4h16M4 9h16M2 14h20M4 14l16 8m0-8L4 22" />
    </svg>
  );
}

function RingedPlanet() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M4 13c-7 6-2 7 9 2S26 5 19 7" />
    </svg>
  );
}

export const icons = {
  genre: Clapperboard,
  subgenre: Layers,
  specification: Settings,
  keyword: Tag,
  action_time: Timer,
  visual_profile: Activity,
  actor: Users,
  director: DirectorChair,
  character: Drama,
  shared_universe: RingedPlanet,
};

export function useCategoryName() {
  const t = useTranslations("Filters");
  return (key: FilterEnum) =>
    key === "actor" || key === "director" || key === "character"
      ? t(key)
      : t(`${key}.name`);
}
