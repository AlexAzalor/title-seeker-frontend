export const SURFACE_LAYERS = [
  "aura",
  "spill",
  "bloom",
  "halo",
  "core",
  "peak",
] as const;

export type SurfaceSetting = (typeof SURFACE_LAYERS)[number] | "intensity";

/** Values are percentages, matching the surface settings controls. */
export type SurfaceSettingsValues = Record<SurfaceSetting, number>;

export const DEFAULT_SURFACE_SETTINGS: SurfaceSettingsValues = {
  intensity: 150,
  aura: 100,
  spill: 100,
  bloom: 10,
  halo: 100,
  core: 100,
  peak: 100,
};

export function surfaceSettingVariable(
  setting: SurfaceSetting,
): `--illuminated-surface-${string}` {
  return setting === "intensity"
    ? "--illuminated-surface-brightness"
    : `--illuminated-surface-${setting}-opacity`;
}
