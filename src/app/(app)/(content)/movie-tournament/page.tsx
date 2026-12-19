import { getLocale } from "next-intl/server";
import { POSTER_URL, AVATAR_URL } from "@/lib/constants";
import { MovieTournament } from "@/components/movie-tournament/movie-tournament";
import { Cinema } from "@/components/movie-tournament/cinema/cinema";

export default async function MovieTournamentPage() {
  const locale = await getLocale();
  return (
    <Cinema>
      <MovieTournament
        lang={locale === "en" ? "en" : "uk"}
        posterUrl={POSTER_URL ?? ""}
        avatarURL={AVATAR_URL ?? ""}
      />
    </Cinema>
  );
}
