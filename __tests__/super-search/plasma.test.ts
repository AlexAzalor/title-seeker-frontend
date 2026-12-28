import { expect, test } from "vitest";
import {
  plasmaArc,
  pulseAt,
  coreRadius,
} from "@/components/super-search/galaxy-map/plasma";
import type { DisplayStar } from "@/components/super-search/galaxy-map/layout";

test("the impulse starts on the higher-scoring rim without changing the link geometry", () => {
  const a = { x: 5, y: 40, radius: 37, movie: { score: 55 } } as DisplayStar;
  const b = { x: 150, y: 95, radius: 21, movie: { score: 92 } } as DisplayStar;
  const arc = plasmaArc(a, b, false);
  const start = arc.points[0],
    end = arc.points.at(-1)!;
  expect(arc.receiver).toBe(a);
  expect(Math.hypot(start.x - b.x, start.y - b.y)).toBeCloseTo(b.radius, 1);
  expect(Math.hypot(end.x - a.x, end.y - a.y)).toBeCloseTo(a.radius, 1);
  a.movie.score = 97;
  const forward = plasmaArc(a, b, false);
  expect(forward.receiver).toBe(b);
  expect(forward.points[0].x).toBeCloseTo(end.x);
  expect(forward.points.at(-1)!.y).toBeCloseTo(start.y);
});

test("a charge travels with a trailing bulge, spreads on impact and leaves a continuous core", () => {
  expect(pulseAt(1 / 6)).toMatchObject({ head: 0, source: 1 });
  const mid = pulseAt(0.5);
  expect(mid.head).toBeCloseTo(0.5);
  expect(coreRadius(0.4, 150, 0.5, mid)).toBeGreaterThan(
    coreRadius(0.6, 150, 0.5, mid),
  );
  expect(pulseAt(0.84).impact).toBeGreaterThan(0.8);
  expect(pulseAt(0.93).spread).toBeGreaterThan(pulseAt(0.84).spread);
  for (const u of [0, 0.25, 0.5, 0.75, 1]) {
    const base = coreRadius(u, 150, 0, pulseAt(0));
    expect(base).toBeGreaterThan(0);
    expect(coreRadius(u, 150, 1, pulseAt(1))).toBeCloseTo(base);
  }
});
