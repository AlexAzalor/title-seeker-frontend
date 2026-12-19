import { useTranslations } from "next-intl";
import { Standby } from "@/components/movie-tournament/cinema/standby/standby";

export default function Loading() {
  const t = useTranslations("MovieTournament");
  return <Standby title={t("title")} label={t("standBy")} />;
}
