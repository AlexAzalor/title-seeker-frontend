import type { CSSProperties } from "react";

import styles from "./illuminated-surface.module.css";

export type SurfaceLight = {
  side: "top" | "right" | "bottom" | "left";
  /** Position along the side, in percent. */
  position: number;
  color: string;
  /** Relative intensity from 0 to 1. */
  intensity: number;
  /** Radius along the edge, in pixels. */
  spread: number;
  /** Radius of the illumination inside the surface, in pixels. */
  inwardDepth: number;
  /** Radius of the bloom across the edge, in pixels. */
  bloom: number;
};

const defaultLights: readonly SurfaceLight[] = [
  {
    side: "top",
    position: 11,
    color: "var(--ts-blue)",
    intensity: 0.68,
    spread: 140,
    inwardDepth: 36,
    bloom: 10,
  },
  {
    side: "top",
    position: 27,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 150,
    inwardDepth: 39,
    bloom: 12,
  },
  {
    side: "top",
    position: 50,
    color: "var(--ts-blue)",
    intensity: 1,
    spread: 145,
    inwardDepth: 37,
    bloom: 12,
  },
  {
    side: "top",
    position: 78,
    color: "var(--ts-violet)",
    intensity: 0.75,
    spread: 150,
    inwardDepth: 36,
    bloom: 10,
  },
  {
    side: "right",
    position: 64,
    color: "var(--ts-cyan)",
    intensity: 0.8,
    spread: 16,
    inwardDepth: 5,
    bloom: 4,
  },
  {
    side: "bottom",
    position: 85,
    color: "var(--ts-blue)",
    intensity: 0.65,
    spread: 140,
    inwardDepth: 35,
    bloom: 9,
  },
  {
    side: "bottom",
    position: 51,
    color: "var(--ts-blue)",
    intensity: 1,
    spread: 150,
    inwardDepth: 44,
    bloom: 12,
  },
  {
    side: "bottom",
    position: 37,
    color: "var(--ts-cyan)",
    intensity: 0.9,
    spread: 140,
    inwardDepth: 39,
    bloom: 11,
  },
  {
    side: "bottom",
    position: 13,
    color: "var(--ts-violet)",
    intensity: 0.6,
    spread: 135,
    inwardDepth: 34,
    bloom: 9,
  },
  {
    side: "left",
    position: 37,
    color: "var(--ts-blue)",
    intensity: 0.8,
    spread: 16,
    inwardDepth: 5,
    bloom: 6,
  },
];

const BLOOM_INSET = 12;

function lightGradient(
  light: SurfaceLight,
  effect: "edge" | "spill" | "bloom",
) {
  const vertical = light.side === "left" || light.side === "right";
  const offset = effect === "bloom" ? BLOOM_INSET : 0;
  const along = offset
    ? `calc(${light.position}% + ${offset - (2 * offset * light.position) / 100}px)`
    : `${light.position}%`;
  const start = `${offset}px`;
  const end = offset ? `calc(100% - ${offset}px)` : "100%";
  const x = vertical ? (light.side === "left" ? start : end) : along;
  const y = vertical ? along : light.side === "top" ? start : end;
  const across =
    effect === "edge"
      ? 4
      : effect === "spill"
        ? light.inwardDepth
        : light.bloom;
  const width = vertical ? across : light.spread;
  const height = vertical ? light.spread : across;
  const opacity =
    light.intensity * (effect === "edge" ? 100 : effect === "spill" ? 32 : 48);
  const color =
    effect === "edge"
      ? `color-mix(in srgb, var(--ts-highlight) 65%, ${light.color})`
      : light.color;

  return `radial-gradient(ellipse ${width}px ${height}px at ${x} ${y}, color-mix(in srgb, ${color} ${opacity}%, transparent) 0%, color-mix(in srgb, ${light.color} ${opacity * 0.55}%, transparent) 25%, transparent 100%)`;
}

type SurfaceStyle = CSSProperties & {
  "--surface-bloom-inset": string;
  "--surface-edge-lights": string;
  "--surface-spill-lights": string;
  "--surface-bloom-lights": string;
};

/**
 * Render as a sibling of content so its backdrop filter cannot trap fixed overlays.
 */
export function IlluminatedSurface({
  lights = defaultLights,
}: {
  lights?: readonly SurfaceLight[];
}) {
  const gradients = (effect: "edge" | "spill" | "bloom") =>
    lights.map((light) => lightGradient(light, effect)).join(", ") || "none";
  const style: SurfaceStyle = {
    "--surface-bloom-inset": `${BLOOM_INSET}px`,
    "--surface-edge-lights": gradients("edge"),
    "--surface-spill-lights": gradients("spill"),
    "--surface-bloom-lights": gradients("bloom"),
  };

  return (
    <div aria-hidden="true" className={styles.surface} style={style}>
      <div className={styles.bloom} />
      <div className={styles.material} />
      <div className={styles.spill} />
      <div className={styles.refraction} />
      <div className={styles.volume} />
      <div className={styles.edge} />
    </div>
  );
}
