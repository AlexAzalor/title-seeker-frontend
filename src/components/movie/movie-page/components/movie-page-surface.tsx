import { cn } from "@/lib/utils";
import { ArchitecturalDivider } from "@/components/my-custom-ui/architectural-divider/architectural-divider";
import {
  IlluminatedSurface,
  type SurfaceLight,
} from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";
import type { SurfaceSettingsValues } from "@/components/my-custom-ui/illuminated-surface/surface-config";

const MOVIE_PAGE_SURFACE_SETTINGS: Partial<SurfaceSettingsValues> = {
  intensity: 100,
};
const MOVIE_PAGE_SURFACE_LIGHTS: readonly SurfaceLight[] = [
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
    position: 31,
    color: "var(--ts-blue)",
    intensity: 0.68,
    spread: 80,
    inwardDepth: 22,
    bloom: 6,
    layered: true,
  },
];

export function MoviePageSurface({
  children,
  className,
  settings,
  lights = MOVIE_PAGE_SURFACE_LIGHTS,
}: {
  children: React.ReactNode;
  className?: string;
  settings?: Partial<SurfaceSettingsValues>;
  lights?: readonly SurfaceLight[];
}) {
  return (
    <section
      className={cn(
        "text-ts-fg relative isolate rounded-[var(--ts-radius-xl)]",
        className,
      )}
    >
      <IlluminatedSurface
        settings={{ ...MOVIE_PAGE_SURFACE_SETTINGS, ...settings }}
        lights={lights}
      />
      <div className="relative z-10 min-w-0">{children}</div>
    </section>
  );
}

export function MoviePageSectionHeading({
  children,
  className,
  hasLeftDivider,
}: {
  children: React.ReactNode;
  className?: string;
  hasLeftDivider?: boolean;
}) {
  return (
    <ArchitecturalDivider
      className={className}
      showLeft={!!hasLeftDivider}
      leftClassName="absolute top-1/2 right-full w-16 -translate-y-1/2 mr-2"
    >
      <h2 className="ts-section-marker min-w-0 text-lg font-semibold">
        {children}
      </h2>
    </ArchitecturalDivider>
  );
}
