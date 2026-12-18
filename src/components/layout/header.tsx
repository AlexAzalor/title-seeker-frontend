import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { ALL_ROLES } from "@/proxy";
import { POSTER_URL } from "@/lib/constants";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { RoleGate } from "@/components/providers/role-gate";
import { TournamentTicket } from "@/components/layout/tournament-ticket/tournament-ticket";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { HeaderNav } from "@/components/layout/header-nav/header-nav";
import { OwnerActions } from "@/components/layout/owner-actions/owner-actions";
import { Search } from "@/components/layout/search/search";
import { LanguageSelector } from "@/components/layout/language-selector";
import { UserProfileMenu } from "@/components/profile/menu-nav/user-profile-menu";
import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";
import type { SurfaceSettingsValues } from "@/components/my-custom-ui/illuminated-surface/surface-config";
import { UserRole } from "@/orval_api/model";
import styles from "./header-nav/header.module.css";

const HEADER_SURFACE_SETTINGS: Partial<SurfaceSettingsValues> = {
  intensity: 113,
  aura: 35,
  spill: 30,
  halo: 80,
};
const HEADER_SURFACE_LIGHTS: readonly SurfaceLight[] = [
  {
    side: "top",
    position: 10,
    color: "var(--ts-blue)",
    intensity: 0.58,
    spread: 80,
    inwardDepth: 22,
    bloom: 6,
    layered: true,
  },
  {
    side: "top",
    position: 26.5,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 150,
    inwardDepth: 26,
    bloom: 12,
    layered: true,
  },
  {
    side: "top",
    position: 52,
    color: "color-mix(in srgb, var(--ts-blue) 62%, var(--ts-cyan))",
    intensity: 1,
    spread: 116,
    inwardDepth: 37,
    bloom: 12,
    layered: true,
  },
  {
    side: "top",
    position: 78,
    color: "var(--ts-violet)",
    intensity: 0.88,
    spread: 150,
    inwardDepth: 24,
    bloom: 10,
    layered: true,
  },
  {
    side: "bottom",
    position: 85,
    color: "var(--ts-cyan)",
    intensity: 0.32,
    spread: 70,
    inwardDepth: 14,
    bloom: 5,
    layered: true,
  },
  {
    side: "bottom",
    position: 49.5,
    color: "color-mix(in srgb, var(--ts-blue) 62%, var(--ts-cyan))",
    intensity: 1,
    spread: 120,
    inwardDepth: 34,
    bloom: 12,
    layered: true,
  },
  {
    side: "bottom",
    position: 37,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 140,
    inwardDepth: 20,
    bloom: 11,
    layered: true,
  },
  {
    side: "bottom",
    position: 12,
    color: "var(--ts-violet)",
    intensity: 0.42,
    spread: 70,
    inwardDepth: 20,
    bloom: 7,
    layered: true,
  },
];

/* Previous (pre-redesign) Header, kept for reference:
export const Header = () => {
  const t = useTranslations("HomePage");
  const tournament = useTranslations("MovieTournament");
  const navigationKeys = Object.keys(t.raw("navigation"));
  const locale = useLocale();

  return (
    <header
      id="movie"
      aria-label="project-header"
      className="bg-header header-shadow flex items-center justify-between px-4 py-4 shadow-sm shadow-gray-200 sm:px-10 lg:px-40"
    >
      <div className="flex items-center justify-between gap-10">
        <Link
          href="/"
          className="group flex items-center gap-3 transition-all duration-300 ease-in-out hover:scale-105"
        >
          <div className="relative">
            <Image
              src="/static/logo.webp"
              alt="Logo"
              width={50}
              height={50}
              className="rounded-full ring-2 shadow-lg ring-white/30 transition-all duration-300 group-hover:shadow-xl group-hover:ring-white/60"
              priority
              loading="eager"
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          </div>

          <p className="to-main-dark-hover from-main-dark-bg hidden bg-gradient-to-r bg-clip-text text-xl font-bold text-transparent drop-shadow-sm transition-all duration-300 group-hover:drop-shadow-md lg:block">
            {t("title")}
          </p>
        </Link>

        <nav className="hidden w-70 items-center justify-center 2xl:flex">
          <ul className="flex items-center space-x-5">
            {navigationKeys.map((key) => (
              <li key={key}>
                <Link href={`/${key}`} className="link-style text-black">
                  {t(`navigation.${key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Search posterURL={POSTER_URL ?? "NO POSTER"} />

      <Button asChild size="icon" className="mx-3 shrink-0 sm:w-auto sm:px-4">
        <Link href="/movie-tournament" aria-label={tournament("title")}>
          <Trophy aria-hidden="true" />
          <span className="hidden sm:inline">{tournament("title")}</span>
        </Link>
      </Button>

      <div className="flex items-center gap-2">
        <RoleGate allowedRoles={[UserRole.owner]}>
          {() => (
            <>
              <Link href="/owner/add-movie" className="hidden lg:block">
                <Button>
                  <PlusCircle />
                  {t("addMovie")}
                </Button>
              </Link>

              <Link href="/owner/quick-add-movie" className="hidden 2xl:block">
                <Button>
                  <PlusCircle />
                  {t("quickAdd")}
                </Button>
              </Link>
            </>
          )}
        </RoleGate>

        <div className="hidden 2xl:block">
          <LanguageSelector locale={locale} />
        </div>

        <div className="hidden 2xl:block">
          <ThemeToggle />
        </div>

        <div className="hidden 2xl:block">
          <RoleGate allowedRoles={ALL_ROLES} showLogin>
            {(session) => <UserProfileMenu user={session.user} />}
          </RoleGate>
        </div>

        <div className="2xl:hidden">
          <SidebarTrigger />
        </div>
      </div>
    </header>
  );
};
*/

// Thin architectural divider: fading ends, a lit segment and a glowing point
const HeaderDivider = () => (
  <div
    aria-hidden="true"
    className="relative hidden h-9 w-px shrink-0 self-center [--ts-endpoint-size:3px] xl:block"
  >
    <div className="ts-divider-vertical ts-line-lit" />
    <span className="ts-endpoint absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
  </div>
);

export const Header = () => {
  const t = useTranslations("HomePage");
  const navigationKeys = Object.keys(t.raw("navigation"));
  const navigationItems = navigationKeys.map((key) => ({
    key,
    label: t(`navigation.${key}`),
  }));
  const locale = useLocale();

  return (
    <header
      id="movie"
      aria-label="project-header"
      className="px-3 pt-1.5 sm:px-6"
    >
      <div className={styles.frame}>
        <IlluminatedSurface
          settings={HEADER_SURFACE_SETTINGS}
          lights={HEADER_SURFACE_LIGHTS}
        />
        <div className="relative flex min-h-16 items-center justify-between gap-2 px-3 sm:min-h-19 sm:gap-3 sm:px-5 2xl:pl-7">
          <Link
            href="/"
            className="group ts-radius-md ts-focus-ring flex shrink-0 items-center gap-3"
          >
            <Image
              src="/static/logo.webp"
              alt="Logo"
              width={50}
              height={50}
              className="ts-transition-glow border-ts-cyan/75 ts-glow-cyan group-hover:border-ts-highlight size-11 rounded-full border-2 sm:size-12.5"
              priority
              loading="eager"
            />
            <p
              className={`${styles.wordmark} ts-text-gradient-brand hidden text-2xl font-bold tracking-[-0.012em] lg:block`}
            >
              {t("title")}
            </p>
          </Link>

          <HeaderDivider />
          <HeaderNav items={navigationItems} />
          <HeaderDivider />

          <Search posterURL={POSTER_URL ?? "NO POSTER"} />

          <HeaderDivider />

          <div
            className={`${styles.actions} flex shrink-0 items-center gap-2 sm:gap-3 2xl:gap-5`}
          >
            <TournamentTicket />

            <RoleGate allowedRoles={[UserRole.owner]}>
              {() => (
                <div className={`${styles.ownerAction} hidden lg:block`}>
                  <OwnerActions />
                </div>
              )}
            </RoleGate>

            <div
              className={`${styles.tools} hidden items-center min-[85rem]:flex`}
            >
              <LanguageSelector locale={locale} />
              <ThemeToggle />
              <RoleGate allowedRoles={ALL_ROLES} showLogin>
                {(session) => <UserProfileMenu user={session.user} />}
              </RoleGate>
            </div>

            <SidebarTrigger className="ts-radius-lg size-10 min-[85rem]:hidden" />
          </div>
        </div>
      </div>
    </header>
  );
};
