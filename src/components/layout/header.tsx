import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { PlusCircle, Trophy } from "lucide-react";
import { ALL_ROLES } from "@/proxy";
import { POSTER_URL } from "@/lib/constants";

import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { RoleGate } from "@/components/providers/role-gate";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { HeaderNav } from "@/components/layout/header-nav/header-nav";
import { Search } from "@/components/layout/search/search";
import { LanguageSelector } from "@/components/layout/language-selector";
import { UserProfileMenu } from "@/components/profile/menu-nav/user-profile-menu";
import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";
import type { SurfaceSettingsValues } from "@/components/my-custom-ui/illuminated-surface/surface-config";
import { UserRole } from "@/orval_api/model";

const HEADER_SURFACE_SETTINGS: Partial<SurfaceSettingsValues> = {};
const HEADER_SURFACE_LIGHTS: readonly SurfaceLight[] = [
  {
    side: "top",
    position: 11,
    color: "var(--ts-blue)",
    intensity: 0.68,
    spread: 80,
    inwardDepth: 22,
    bloom: 6,
    layered: true,
  },
  {
    side: "top",
    position: 27,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 150,
    inwardDepth: 39,
    bloom: 12,
    layered: true,
  },
  {
    side: "top",
    position: 50,
    color: "var(--ts-blue)",
    intensity: 1,
    spread: 145,
    inwardDepth: 37,
    bloom: 12,
    layered: true,
  },
  {
    side: "top",
    position: 78,
    color: "var(--ts-violet)",
    intensity: 0.75,
    spread: 150,
    inwardDepth: 36,
    bloom: 10,
    layered: true,
  },
  {
    side: "right",
    position: 60,
    color: "var(--ts-cyan)",
    intensity: 0.36,
    spread: 22,
    inwardDepth: 12,
    bloom: 4,
    layered: true,
  },
  {
    side: "bottom",
    position: 85,
    color: "var(--ts-blue)",
    intensity: 0.65,
    spread: 56,
    inwardDepth: 18,
    bloom: 5,
    layered: true,
  },
  {
    side: "bottom",
    position: 51,
    color: "var(--ts-blue)",
    intensity: 1,
    spread: 150,
    inwardDepth: 44,
    bloom: 12,
    layered: true,
  },
  {
    side: "bottom",
    position: 37,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 140,
    inwardDepth: 39,
    bloom: 11,
    layered: true,
  },
  {
    side: "bottom",
    position: 13,
    color: "var(--ts-violet)",
    intensity: 0.6,
    spread: 70,
    inwardDepth: 20,
    bloom: 7,
    layered: true,
  },
  {
    side: "left",
    position: 37,
    color: "var(--ts-blue)",
    intensity: 0.8,
    spread: 22,
    inwardDepth: 8,
    bloom: 3,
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
                  {t("quicklyAddMovie")}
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
const HeaderDivider = ({ className = "" }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`relative h-9 w-px shrink-0 self-center ${className}`}
  >
    <div className="ts-divider-vertical ts-line-lit" />
    <span className="ts-endpoint absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
  </div>
);

export const Header = () => {
  const t = useTranslations("HomePage");
  const tournament = useTranslations("MovieTournament");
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
      className="px-3 pt-3 sm:px-6"
    >
      <div className="relative">
        <IlluminatedSurface
          settings={HEADER_SURFACE_SETTINGS}
          lights={HEADER_SURFACE_LIGHTS}
        />
        <div className="relative flex items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
          <div className="flex shrink-0 items-center gap-4 2xl:gap-6">
            <Link
              href="/"
              className="group ts-radius-md ts-focus-ring flex items-center gap-3"
            >
              <Image
                src="/static/logo.webp"
                alt="Logo"
                width={50}
                height={50}
                className="ts-transition-glow border-ts-border-illuminated group-hover:ts-glow-cyan size-11 rounded-full border"
                priority
                loading="eager"
              />

              <p className="ts-text-gradient-brand hidden text-xl font-bold lg:block">
                {t("title")}
              </p>
            </Link>

            <HeaderDivider className="hidden 2xl:block" />

            <HeaderNav items={navigationItems} />
          </div>

          <HeaderDivider className="hidden 2xl:block" />

          <Search posterURL={POSTER_URL ?? "NO POSTER"} />

          <HeaderDivider className="hidden md:block" />

          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="violet"
              size="icon"
              className="ts-radius-full shrink-0 sm:w-auto sm:px-4"
            >
              <Link href="/movie-tournament" aria-label={tournament("title")}>
                <Trophy aria-hidden="true" />
                <span className="hidden sm:inline">{tournament("title")}</span>
              </Link>
            </Button>

            <RoleGate allowedRoles={[UserRole.owner]}>
              {() => (
                <>
                  <Link href="/owner/add-movie" className="hidden lg:block">
                    <Button>
                      <PlusCircle />
                      {t("addMovie")}
                    </Button>
                  </Link>

                  <Link
                    href="/owner/quick-add-movie"
                    className="hidden 2xl:block"
                  >
                    <Button>
                      <PlusCircle />
                      {t("quicklyAddMovie")}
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
              <SidebarTrigger className="size-10" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
