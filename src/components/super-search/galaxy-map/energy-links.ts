import { config } from "./config";
import type { Connection, DisplayStar, Point, projectGalaxy } from "./layout";
import { coreRadius, plasmaArc, pulseAt } from "./plasma";

type View = ReturnType<typeof projectGalaxy>;
type Beam = ReturnType<typeof beam>;
type Context = CanvasRenderingContext2D;

/** Cache arc samples and the matching pointer path between camera updates.
 * @example beam(a,b,link.color,link.bridge,view.scale,index)
 */
function beam(
  a: DisplayStar,
  b: DisplayStar | (Point & { radius: number }),
  color: string,
  bridge: boolean,
  scale: number,
  index: number,
) {
  const arc = plasmaArc(a, b, bridge);
  const path = new Path2D();
  for (const point of arc.points) path.lineTo(point.x, point.y);
  return {
    ...arc,
    path,
    color,
    weight: Math.min(1.55, Math.max(0.7, scale)) * (bridge ? 1.2 : 1),
    seed: (index * 0.61803398875) % 1,
    active: false,
    glow: 0,
    link: undefined as Connection | undefined,
  };
}

/** Render a soft, additive bloom on the source, crest or impact point.
 * @example bloom(ctx, point, 20, beam.color, .8)
 */
function bloom(
  ctx: Context,
  p: Point,
  r: number,
  color: string,
  alpha: number,
) {
  if (alpha < 0.01) return;
  const light = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
  light.addColorStop(0, "white");
  light.addColorStop(0.2, color);
  light.addColorStop(1, "transparent");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = light;
  ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
}

/** Sweep the absorbed charge in both directions along the receiving poster.
 * @example rimWave(ctx,item,1,pulseAt(.87))
 */
function rimWave(
  ctx: Context,
  item: Beam,
  width: number,
  pulse: ReturnType<typeof pulseAt>,
) {
  if (pulse.impact < 0.01) return;
  const { receiver, points, color } = item;
  const hit = points[points.length - 1];
  const angle = Math.atan2(hit.y - receiver.y, hit.x - receiver.x);
  const radius = receiver.radius + 2 * width;
  const extent = 0.08 + Math.PI * 0.6 * pulse.spread;
  const intensity = pulse.impact * 0.65;
  const arc = new Path2D();
  arc.arc(receiver.x, receiver.y, radius, angle - extent, angle + extent);
  ctx.strokeStyle = color;
  ctx.lineWidth = 9 * width;
  ctx.globalAlpha = intensity * 0.45;
  ctx.stroke(arc);
  ctx.lineWidth = 3 * width;
  ctx.strokeStyle = "white";
  ctx.globalAlpha = intensity;
  ctx.stroke(arc);
  for (const side of [-1, 1]) {
    const tip = angle + side * extent;
    bloom(
      ctx,
      {
        x: receiver.x + Math.cos(tip) * radius,
        y: receiver.y + Math.sin(tip) * radius,
      },
      14 * width,
      color,
      intensity,
    );
  }
}

/** Offset both edges along the curve normals, so the passing impulse deforms
 * the white core itself. A second pass adds the glow and small drifting sparks.
 * @example drawBeam(ctx,item,0.5)
 */
function drawBeam(ctx: Context, item: Beam, phase: number) {
  const { color, path, points, length, glow, seed } = item;
  const width = item.weight * (1 + glow * 0.48);
  const pulse = pulseAt(phase);
  const core = new Path2D();
  const count = points.length - 1;
  for (let i = 0; i <= 2 * count + 1; i++) {
    const side = i <= count ? 1 : -1;
    const { u, x, y, nx, ny } = points[side === 1 ? i : 2 * count + 1 - i];
    const radius = coreRadius(u, length, phase, pulse) * width * side;
    core.lineTo(x + radius * nx, y + radius * ny);
  }
  core.closePath();

  ctx.globalCompositeOperation = "lighter";
  // Approximate the halo with increasingly faint layers on the cached path.
  // Keep individual falloff steps small even when zoomed in.
  ctx.strokeStyle = color;
  const layers = Math.ceil(12 * width);
  for (let i = layers; i > 0; i--) {
    const t = i / layers;
    ctx.lineWidth = (4 + 32 * t) * width;
    ctx.globalAlpha = ((3.6 + glow) * Math.exp(-4 * t)) / layers;
    ctx.stroke(path);
  }
  ctx.lineWidth = 3.6 * width;
  ctx.globalAlpha = 0.35;
  ctx.stroke(core);
  ctx.lineWidth = 1.6 * width;
  ctx.globalAlpha = 0.74;
  ctx.stroke(core);

  const head = points[Math.min(count, Math.round(count * pulse.head))];
  bloom(
    ctx,
    points[0],
    width * (16 + pulse.source * 15),
    color,
    0.28 + 0.56 * pulse.source,
  );
  bloom(ctx, head, width * 21, color, 0.76 * pulse.strength);
  bloom(
    ctx,
    points[count],
    width * (14 + pulse.impact * 16),
    color,
    0.26 + 0.65 * pulse.impact,
  );
  rimWave(ctx, item, width, pulse);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.fillStyle = "white";
  ctx.fill(core);

  const particles = Math.min(42, Math.ceil(length / 6));
  for (let i = 0; i < particles; i++) {
    const t = (phase * 2 + seed + Math.sin(i * 31.7) * 0.45 + 0.5) % 1;
    const p =
      points[Math.floor(count * (((i * 0.3819 + seed) % 1) * 0.82 + 0.18 * t))];
    const drift = (i % 2 ? -1 : 1) * (4 + 16 * t) * width;
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.85;
    ctx.fillStyle = i % 3 === 0 ? color : "white";
    ctx.beginPath();
    ctx.arc(
      p.x + p.nx * drift,
      p.y + p.ny * drift,
      (0.48 + (i % 4) * 0.2) * width,
      0,
      2 * Math.PI,
    );
    ctx.fill();
  }
}

/**
 * Animate only the transparent layer beneath the posters. Keep glow intensity
 * across hover changes and camera updates, and pause when offscreen. Reduced
 * motion uses static highlights and no animation loop.
 * @example const layer = createEnergyLayer(canvas); layer.dispose()
 */
export function createEnergyLayer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let beams: Beam[] = [];
  let visible = true,
    disposed = false,
    raf = 0,
    last = 0;
  function draw(now: number) {
    const elapsed = now - last;
    last = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const item of beams) {
      const target = Number(item.active);
      item.glow = motion.matches
        ? target
        : target + (item.glow - target) * Math.exp(-elapsed / 105);
      const phase = motion.matches
        ? 0
        : (now / config.pulseCycleMs + item.seed) % 1;
      drawBeam(ctx, item, phase);
    }
    ctx.globalAlpha = 1;
  }
  function tick(now: number) {
    if (disposed || !visible || motion.matches || !beams.length) return;
    if (now - last >= 1000 / 30 - 1) draw(now);
    raf = requestAnimationFrame(tick);
  }
  function refresh() {
    if (disposed) return;
    cancelAnimationFrame(raf);
    draw(performance.now());
    if (visible && beams.length && !motion.matches)
      raf = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  motion.addEventListener("change", refresh);
  function update(
    view: View,
    links: Connection[],
    selected: string | undefined,
    highlighted: Connection | undefined,
    w: number,
    h: number,
    dpr: number,
  ) {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const previous = beams;
    beams = [];
    for (const link of links) {
      const a = view.projected.get(link.source),
        b = view.projected.get(link.target);
      if (!a || !b) continue;
      const item = beam(
        a,
        b,
        link.color,
        link.bridge,
        view.scale,
        beams.length,
      );
      item.link = link;
      item.active =
        link === highlighted ||
        selected === link.source ||
        selected === link.target;
      item.glow = previous.find((old) => old.link === link)?.glow ?? 0;
      beams.push(item);
    }
    for (const [index, bubble] of view.bubbles.entries()) {
      const a = view.projected.get(bubble.source)!;
      const item = beam(
        a,
        { ...bubble, radius: bubble.diameter / 2 },
        bubble.color,
        false,
        view.scale,
        view.projected.size + index,
      );
      item.active = selected === bubble.source;
      item.glow =
        previous.find((old) => !old.link && old.seed === item.seed)?.glow ?? 0;
      beams.push(item);
    }
    refresh();
  }
  function connectionAt(x: number, y: number) {
    ctx.save();
    ctx.resetTransform();
    ctx.lineWidth = 16;
    const hit = beams.find(
      (item) => item.link && ctx.isPointInStroke(item.path, x, y),
    );
    ctx.restore();
    return hit?.link;
  }
  return {
    update,
    connectionAt,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      motion.removeEventListener("change", refresh);
    },
  };
}
