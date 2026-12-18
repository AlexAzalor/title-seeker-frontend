import { useEffect, useRef } from "react";

import styles from "./search-button.module.css";

const LAP_SECONDS = 40;
const FRAME_MS = 1000 / 30;
const TAIL = 0.27;
const STEPS = 48;

/**
 * Sample the rounded border clockwise by distance, starting on the top edge.
 * The second half mirrors the first through the center. Positive offsets bend
 * the filament outward without changing its speed through the corners.
 * @example const point = createContour(137, 45, 13.5); point(0.25, 1);
 */
function createContour(width: number, height: number, radius: number) {
  const horizontal = width - 2 * radius;
  const vertical = height - 2 * radius;
  const arc = (Math.PI * radius) / 2;
  const half = horizontal + vertical + 2 * arc;

  return (turn: number, offset: number) => {
    const distance = (turn - Math.floor(turn)) * 2 * half;
    const side = distance < half ? 1 : -1;
    const d = distance % half;
    const r = radius + offset;
    if (d < horizontal) {
      return { x: side * (d - horizontal / 2), y: -side * (vertical / 2 + r) };
    }
    const right = d - horizontal - arc;
    if (right >= 0 && right < vertical) {
      return {
        x: side * (horizontal / 2 + r),
        y: side * (right - vertical / 2),
      };
    }
    const corner = right < 0 ? -1 : 1;
    const angle = (right < 0 ? right : right - vertical) / radius;
    return {
      x: side * (horizontal / 2 + r * Math.cos(angle)),
      y: side * ((corner * vertical) / 2 + r * Math.sin(angle)),
    };
  };
}

/**
 * Trace a rippling line clockwise around the border. Each line fades along
 * its length and occasionally sprouts a short branch.
 * @example drawCurrent(ctx, contour, seconds, 0);
 */
function drawCurrent(
  ctx: CanvasRenderingContext2D,
  point: ReturnType<typeof createContour>,
  seconds: number,
  index: 0 | 1,
) {
  const turn = 0.24 + seconds / LAP_SECONDS + index / 2;
  const phase = seconds * 3.6 + index * 7;
  const start = point(turn, 0);
  const fork = Math.max(0, Math.cos(seconds * 2.1 + index * Math.PI)) ** 4;

  // Adjust the main stream's width here, in CSS pixels.
  ctx.lineWidth = 0.4;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const bend =
      Math.min(1, t * 8) *
      (1.1 * Math.sin(i * 0.45 - phase) +
        0.65 * Math.sin(i * 0.91 + phase * 1.3) +
        0.38 * Math.sin(i * 2.4 - phase * 1.7));
    const p = point(turn - t * TAIL, bend);
    ctx.lineTo(p.x, p.y);
    if (i === 12 && fork > 0.005) {
      ctx.globalAlpha = 0.8 * fork;
      const branch = new Path2D();
      branch.moveTo(p.x, p.y);
      for (const [step, shift] of [
        [2, 2.4],
        [4, 1.7],
        [7, 4.2],
      ]) {
        const tip = point(turn - ((i + step) * TAIL) / STEPS, bend - shift);
        branch.lineTo(tip.x, tip.y);
      }
      ctx.stroke(branch);
    }
    // Fade by traveled distance even when a trail wraps around two corners.
    if (i % 4 === 0) {
      ctx.globalAlpha = 1 - t + 0.06;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    }
  }

  ctx.globalAlpha = 1;
}

/**
 * Draw opposite currents on a small, transparent canvas without re-rendering
 * the header. Render at 30 FPS while visible, or once for reduced motion.
 * @example <Button><ElectricRim /><SearchIcon /></Button>
 */
export function ElectricRim() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const button = canvas?.parentElement;
    if (!canvas || !button) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let seconds = 0;
    let frame: number;

    const sync = () => {
      cancelAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const scale = window.devicePixelRatio;
      const w = Math.round(width * scale);
      const h = Math.round(height * scale);
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      ctx.setTransform(scale, 0, 0, scale, w / 2, h / 2);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.strokeStyle = getComputedStyle(canvas).color;
      const radius = parseFloat(getComputedStyle(button).borderTopLeftRadius);
      const contour = createContour(
        button.clientWidth - 1,
        button.clientHeight - 1,
        radius - 0.5,
      );

      let last = performance.now();
      let next = last;
      const draw = (now: number) => {
        if (!motion.matches) frame = requestAnimationFrame(draw);
        if (now < next) return;
        // Keep the cadence aligned to elapsed time across display refresh rates.
        next += (1 + Math.floor((now - next) / FRAME_MS)) * FRAME_MS;
        seconds += (now - last) / 1000;
        last = now;
        ctx.clearRect(-width / 2, -height / 2, width, height);
        drawCurrent(ctx, contour, seconds, 0);
        drawCurrent(ctx, contour, seconds, 1);
      };
      draw(last);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(button);
    const observer = new ResizeObserver(sync);
    observer.observe(button);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={ref} className={styles.rim} aria-hidden="true" />;
}
