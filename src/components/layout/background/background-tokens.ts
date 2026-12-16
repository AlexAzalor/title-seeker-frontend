/**
 * Reads the Stage 1 `--ts-*` design tokens for the global background.
 * Tokens are read from an element (not hard-coded), so theme changes and
 * future scoped overrides (e.g. entity accents) resolve automatically.
 */

export type Rgb = [number, number, number];

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const readVar = (element: Element, name: string) =>
  getComputedStyle(element).getPropertyValue(name).trim();

export const parseColor = (value: string): Rgb | null => {
  const match = /^#([0-9a-f]{3,8})$/i.exec(value.trim());
  if (!match) return null;
  let hex = match[1];
  if (hex.length === 3 || hex.length === 4) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (hex.length !== 6 && hex.length !== 8) return null;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;
};

const parseSeconds = (value: string, fallback: number) => {
  const match = /^(-?\d*\.?\d+)(ms|s)$/.exec(value);
  if (!match) return fallback;
  const amount = parseFloat(match[1]);
  return match[2] === "ms" ? amount / 1000 : amount;
};

export const cubicBezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const error = sampleX(t) - x;
      if (Math.abs(error) < 1e-5) return sampleY(t);
      const slope = slopeX(t);
      if (Math.abs(slope) < 1e-6) break;
      t -= error / slope;
    }
    let low = 0;
    let high = 1;
    t = x;
    for (let i = 0; i < 20; i++) {
      const error = sampleX(t) - x;
      if (Math.abs(error) < 1e-5) break;
      if (error > 0) high = t;
      else low = t;
      t = (low + high) / 2;
    }
    return sampleY(t);
  };
};

const parseEasing = (value: string) => {
  const match = /cubic-bezier\(([^)]+)\)/.exec(value);
  const numbers = match?.[1].split(",").map(parseFloat);
  if (numbers?.length === 4 && numbers.every(Number.isFinite)) {
    return cubicBezier(numbers[0], numbers[1], numbers[2], numbers[3]);
  }
  return cubicBezier(0.45, 0, 0.55, 1);
};

/* Aurora palette ---------------------------------------------------------- */

/** Flat layout of the palette so it can be lerped between themes cheaply. */
export const PALETTE = {
  base: 0,
  base2: 3,
  deep: 6,
  cyan: 9,
  blue: 12,
  violet: 15,
  purple: 18,
  highlight: 21,
  opacity: 24,
  size: 28,
} as const;

const COLOR_TOKENS: [keyof typeof PALETTE, string][] = [
  ["base", "--ts-bg"],
  ["base2", "--ts-bg-secondary"],
  ["deep", "--ts-bg-deep"],
  ["cyan", "--ts-aurora-cyan"],
  ["blue", "--ts-aurora-blue"],
  ["violet", "--ts-aurora-violet"],
  ["purple", "--ts-aurora-purple"],
  ["highlight", "--ts-highlight"],
];

const OPACITY_TOKENS = [
  "--ts-aurora-cyan-opacity",
  "--ts-aurora-blue-opacity",
  "--ts-aurora-violet-opacity",
  "--ts-aurora-purple-opacity",
];

export const readAuroraPalette = (element: Element) => {
  const palette = new Float32Array(PALETTE.size);
  for (const [key, token] of COLOR_TOKENS) {
    const rgb = parseColor(readVar(element, token));
    if (!rgb) return null;
    palette.set(rgb, PALETTE[key]);
  }
  for (let i = 0; i < OPACITY_TOKENS.length; i++) {
    const opacity = parseFloat(readVar(element, OPACITY_TOKENS[i]));
    if (!Number.isFinite(opacity)) return null;
    palette[PALETTE.opacity + i] = opacity;
  }
  return palette;
};

/* Timings ------------------------------------------------------------------ */

// No token exists for the distant layers; the spec range is 90-120s.
const DISTANT_PERIODS = [90, 120] as const;

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export type AuroraTimings = {
  primary: number;
  secondary: number;
  distantA: number;
  distantB: number;
  breathing: number;
  theme: number;
  /** Shortest time after which every layer loops, so the clock can wrap seamlessly. */
  wrap: number;
  ease: (t: number) => number;
};

export const readAuroraTimings = (element: Element): AuroraTimings => {
  const primary = Math.max(
    1,
    Math.round(parseSeconds(readVar(element, "--ts-duration-aurora"), 60)),
  );
  const secondary = Math.max(
    1,
    Math.round(parseSeconds(readVar(element, "--ts-duration-atmospheric"), 45)),
  );
  const breathing = Math.max(
    1,
    Math.round(parseSeconds(readVar(element, "--ts-duration-breathing"), 12)),
  );
  const [distantA, distantB] = DISTANT_PERIODS;
  const wrap = [secondary, distantA, distantB, breathing].reduce(
    (total, period) => (total * period) / gcd(total, period),
    primary,
  );

  return {
    primary,
    secondary,
    distantA,
    distantB,
    breathing,
    theme: parseSeconds(readVar(element, "--ts-duration-theme"), 0.5) * 1000,
    wrap,
    ease: parseEasing(readVar(element, "--ts-ease-atmospheric")),
  };
};

/* Particles ---------------------------------------------------------------- */

export type ParticleTheme = {
  colors: string[];
  opacity: number;
  twinkle: number;
};

export const readParticleTheme = (element: Element): ParticleTheme | null => {
  const primary = readVar(element, "--ts-particle-primary");
  const secondary = readVar(element, "--ts-particle-secondary");
  const highlight = readVar(element, "--ts-particle-highlight");
  const min = parseFloat(readVar(element, "--ts-particle-opacity-min"));
  const max = parseFloat(readVar(element, "--ts-particle-opacity-max"));
  if (!primary || !secondary || !highlight) return null;
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= 0) return null;

  return {
    // Primary appears twice so the cyan family dominates, as in the mockups
    colors: [primary, primary, secondary, highlight],
    opacity: clamp(max, 0, 1),
    // Particles twinkle between (1 - 0.6 * twinkle) and 1 of their opacity,
    // which maps the min/max token range onto the particle brightness range
    twinkle: clamp((1 - min / max) / 0.6, 0, 1),
  };
};
