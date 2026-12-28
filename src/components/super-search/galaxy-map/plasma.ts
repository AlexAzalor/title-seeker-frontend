import type { DisplayStar, Point } from "./layout";

type Endpoint = Point & { radius: number };
const tau = 2 * Math.PI;

function smooth(value: number) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

/**
 * The reference repeats every three seconds. Hold the impulse on the source
 * until charged, then let its tail pass into the receiving rim before reset.
 * @example pulseAt(0.5) // the crest is halfway across
 */
export function pulseAt(phase: number) {
  const travel = (phase - 1 / 6) * 1.5;
  const charge = smooth(phase * 6);
  const spread = smooth((phase - 0.79) / 0.21);
  return {
    head: Math.max(0, travel),
    strength: charge * (1 - smooth((phase - 0.84) / 0.16)),
    source: charge * (1 - smooth(travel * 6)),
    impact: smooth((phase - 0.77) / 0.07) * (1 - spread),
    spread,
  };
}

/**
 * Intersect the existing quadratic arc with both circular rims. Sample in
 * descending score order without flipping the curve or changing hit testing.
 * A count bubble has no individual score and receives energy from its poster.
 * @example plasmaArc(a, b, true)
 */
export function plasmaArc(
  a: DisplayStar,
  b: Endpoint | DisplayStar,
  bridge: boolean,
) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  const bend = (dx * dy > 0 ? -1 : 1) * (bridge ? 0.18 : 0.4);
  // Distance from either endpoint is monotone for these bend magnitudes.
  function rim(radius: number) {
    let lo = 0,
      hi = Math.min(1, radius / distance);
    for (let i = 0; i < 12; i++) {
      const t = (lo + hi) / 2;
      if (distance * t * Math.hypot(1, 2 * bend * (1 - t)) < radius) lo = t;
      else hi = t;
    }
    return lo;
  }
  const reverse = "movie" in b && b.movie.score > a.movie.score;
  const start = rim(a.radius),
    end = 1 - rim(b.radius);
  const length = Math.max(1, (end - start) * distance);
  const count = Math.min(180, Math.max(24, Math.ceil(length / 2)));
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const u = i / count;
    const t = start + (end - start) * (reverse ? 1 - u : u);
    const offset = 2 * t * (1 - t) * bend;
    const slope = 2 * (1 - 2 * t) * bend;
    const norm = distance * Math.hypot(1, slope);
    return {
      u,
      x: a.x + dx * t - dy * offset,
      y: a.y + dy * t + dx * offset,
      nx: -(dy + dx * slope) / norm,
      ny: (dx - dy * slope) / norm,
    };
  });
  return { points, length, receiver: reverse ? a : b };
}

/**
 * Combine slow, local swells with a narrow leading edge and a longer,
 * tapering wake. The baseline never drops to zero between impulses.
 * @example coreRadius(0.4, 80, 0.5, pulseAt(0.5))
 */
export function coreRadius(
  u: number,
  length: number,
  phase: number,
  pulse: ReturnType<typeof pulseAt>,
) {
  const time = tau * phase;
  const s = u * Math.max(55, length);
  const ripple =
    0.18 * Math.sin(s * 0.22 - time * 2) +
    0.12 * Math.sin(s * 0.39 + time * 3) +
    0.09 * Math.cos(s * 0.68 - time);
  const flare = Math.exp(-Math.min(u, 1 - u) * Math.max(10, length / 6));
  const delta = u - pulse.head;
  const width = delta > 0 ? 0.057 : 0.18;
  const crest = Math.exp(-((delta / width) ** 2));
  return 1.65 + ripple + flare * 3.3 + pulse.strength * crest * 3.8;
}
