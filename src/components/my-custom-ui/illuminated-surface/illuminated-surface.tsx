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
  /** Render the six-layer source treatment in addition to the base edge lighting. */
  layered?: boolean;
};

const defaultLights: readonly SurfaceLight[] = [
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
  // Main light 1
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
  // Main light 2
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
  // Main light 3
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
  // // Main light 4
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
  // Main light 5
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

function edgePosition(light: SurfaceLight) {
  const along = `${light.position}%`;
  const across =
    light.side === "top"
      ? "1px"
      : light.side === "bottom"
        ? "calc(100% - 1px)"
        : along;
  return light.side === "left"
    ? { x: "1px", y: along }
    : light.side === "right"
      ? { x: "calc(100% - 1px)", y: along }
      : { x: along, y: across };
}

function expandedEdgePosition(light: SurfaceLight) {
  const offset = BLOOM_INSET * (1 - (2 * light.position) / 100);
  const along =
    offset < 0
      ? `calc(${light.position}% - ${Math.abs(offset).toFixed(2)}px)`
      : `calc(${light.position}% + ${offset.toFixed(2)}px)`;
  const across =
    light.side === "top"
      ? `${BLOOM_INSET}px`
      : light.side === "bottom"
        ? `calc(100% - ${BLOOM_INSET}px)`
        : along;
  return light.side === "left"
    ? { x: `${BLOOM_INSET}px`, y: along }
    : light.side === "right"
      ? { x: `calc(100% - ${BLOOM_INSET}px)`, y: along }
      : { x: along, y: across };
}

function layeredLightEffects(lights: readonly SurfaceLight[]) {
  const px = (value: number) => `${Number(value.toFixed(2))}px`;
  const sources = lights
    .filter((light) => light.layered)
    .map((light) => {
      const vertical = light.side === "left" || light.side === "right";
      const edge = edgePosition(light);
      const outer = expandedEdgePosition(light);
      const ellipse = (along: number, across: number) =>
        vertical ? `${px(across)} ${px(along)}` : `${px(along)} ${px(across)}`;
      const tint = (color: string, opacity: number) =>
        `color-mix(in srgb, ${color} ${Number((opacity * light.intensity).toFixed(2))}%, transparent)`;
      const whiteTint = (white: number, opacity: number) =>
        tint(`color-mix(in srgb, #ffffff ${white}%, ${light.color})`, opacity);
      const gradient = (
        size: string,
        position: { x: string; y: string },
        stops: string[],
      ) =>
        `radial-gradient(ellipse ${size} at ${position.x} ${position.y}, ${stops.join(", ")})`;

      return {
        aura: gradient(
          ellipse(light.spread * 0.95, light.inwardDepth * 0.65),
          edge,
          [
            `${tint(light.color, 28)} 0%`,
            `${tint(light.color, 18)} 20%`,
            `${tint(light.color, 9)} 45%`,
            `${tint(light.color, 3)} 75%`,
            "transparent 100%",
          ],
        ),
        spill: gradient(
          ellipse(light.spread * 0.7, light.inwardDepth * 0.45),
          edge,
          [
            `${tint(light.color, 55)} 0%`,
            `${tint(light.color, 42)} 15%`,
            `${tint(light.color, 28)} 30%`,
            `${tint(light.color, 14)} 50%`,
            `${tint(light.color, 4)} 80%`,
            "transparent 100%",
          ],
        ),
        bloom: gradient(
          ellipse(light.spread * 0.65, light.bloom * 1.25),
          outer,
          [
            `${tint(light.color, 85)} 0%`,
            `${tint(light.color, 65)} 12%`,
            `${tint(light.color, 35)} 32%`,
            `${tint(light.color, 12)} 60%`,
            `${tint(light.color, 3)} 85%`,
            "transparent 100%",
          ],
        ),
        halo: gradient(ellipse(light.spread * 0.42, light.bloom * 0.65), edge, [
          `${whiteTint(80, 100)} 0%`,
          `${whiteTint(45, 100)} 12%`,
          `${tint(light.color, 100)} 26%`,
          `${tint(light.color, 60)} 45%`,
          `${tint(light.color, 20)} 70%`,
          "transparent 100%",
        ]),
        core: gradient(ellipse(light.spread * 0.64, 2), edge, [
          `${tint("#ffffff", 100)} 0%`,
          `${whiteTint(95, 100)} 8%`,
          `${whiteTint(75, 100)} 18%`,
          `${whiteTint(45, 100)} 30%`,
          `${tint(light.color, 100)} 45%`,
          `${tint(light.color, 50)} 65%`,
          `${tint(light.color, 12)} 85%`,
          "transparent 100%",
        ]),
        peak: gradient(ellipse(light.spread * 0.14, 1.2), edge, [
          `${tint("#ffffff", 100)} 0%`,
          `${tint("#ffffff", 100)} 12%`,
          `${whiteTint(90, 100)} 30%`,
          `${whiteTint(50, 100)} 50%`,
          "transparent 100%",
        ]),
      };
    });
  const combine = (layer: keyof (typeof sources)[number]) =>
    sources.map((source) => source[layer]).join(", ") || "none";

  return {
    aura: combine("aura"),
    spill: combine("spill"),
    bloom: combine("bloom"),
    halo: combine("halo"),
    core: combine("core"),
    peak: combine("peak"),
  };
}

type SurfaceStyle = CSSProperties & {
  "--surface-bloom-inset": string;
  "--surface-edge-lights": string;
  "--surface-spill-lights": string;
  "--surface-bloom-lights": string;
  "--surface-star-aura": string;
  "--surface-star-spill": string;
  "--surface-star-bloom": string;
  "--surface-star-halo": string;
  "--surface-star-core": string;
  "--surface-star-peak": string;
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
  const starLayers = layeredLightEffects(lights);
  const style: SurfaceStyle = {
    "--surface-bloom-inset": `${BLOOM_INSET}px`,
    "--surface-edge-lights": gradients("edge"),
    "--surface-spill-lights": gradients("spill"),
    "--surface-bloom-lights": gradients("bloom"),
    "--surface-star-aura": starLayers.aura,
    "--surface-star-spill": starLayers.spill,
    "--surface-star-bloom": starLayers.bloom,
    "--surface-star-halo": starLayers.halo,
    "--surface-star-core": starLayers.core,
    "--surface-star-peak": starLayers.peak,
  };

  return (
    <div aria-hidden="true" className={styles.surface} style={style}>
      <div className={styles.bloom} />
      <div className={styles.starBloom} />
      <div className={styles.material} />
      <div className={styles.spill} />
      <div className={styles.starAura} />
      <div className={styles.starSpill} />
      <div className={styles.refraction} />
      <div className={styles.starHalo} />
      <div className={styles.volume} />
      <div className={styles.edge} />
      <div className={styles.starCore} />
      <div className={styles.starPeak} />
    </div>
  );
}
