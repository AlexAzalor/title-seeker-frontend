import { getImageProps } from "next/image";
import { POSTER_URL } from "@/lib/constants";
import { config } from "./config";
import type {
  DisplayStar,
  Connection,
  Point,
  Size,
  projectGalaxy,
} from "./layout";

type Projection = ReturnType<typeof projectGalaxy>;
type Context = CanvasRenderingContext2D;
type Frame = {
  size: Size;
  view: Projection;
  links: Connection[];
  selected?: string;
  highlighted?: Connection;
  locale: string;
};

function circle(ctx: Context, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

/**
 * Keep images private to this map. Start downloads only at visible LOD,
 * promote cached thumbnails as needed and coalesce decodes into one paint.
 * @example const renderer = createRenderer(canvas); renderer.paint(frame)
 */
export function createRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const paths = new Map<Connection, Path2D>();
  const images = new Map<string, HTMLImageElement>();
  let frame: Frame;
  let raf = 0;
  let disposed = false;
  function invalidate() {
    if (!raf && !disposed)
      raf = requestAnimationFrame(() => {
        raf = 0;
        paint(frame);
      });
  }
  function poster(filename: string, large: boolean) {
    const width = large ? 256 : 32;
    const key = width + ":" + filename;
    let image = images.get(key);
    if (!image) {
      image = new Image();
      image.decoding = "async";
      image.onload = invalidate;
      image.src = getImageProps({
        src: POSTER_URL + "/posters/" + filename,
        alt: "",
        width,
        height: width * 1.5,
      }).props.src;
    }
    images.delete(key);
    images.set(key, image);
    if (image.complete && image.naturalWidth) return image;
    const thumbnail = images.get("32:" + filename);
    return thumbnail?.complete && thumbnail.naturalWidth ? thumbnail : null;
  }
  function paint(next: Frame) {
    frame = next;
    const {
      size: { width, height },
      view: { visible, projected, bubbles, scale },
      links,
      selected,
    } = frame;
    const dpr = Math.min(window.devicePixelRatio || 1, config.resolution);
    const w = Math.round(width * dpr),
      h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    paths.clear();
    const lit = new Set<string>();
    if (selected) lit.add(selected);
    for (const link of links) {
      const { source, target, color, bridge } = link;
      const a = projected.get(source),
        b = projected.get(target);
      if (!a || !b) continue;
      const active =
        frame.highlighted === link ||
        selected === source ||
        selected === target;
      if (active) {
        lit.add(source);
        lit.add(target);
      }
      paths.set(link, drawLink(ctx, a, b, color, active, bridge, scale));
    }
    for (const bubble of bubbles) {
      const a = projected.get(bubble.source)!;
      drawLink(
        ctx,
        a,
        bubble,
        bubble.color,
        selected === bubble.source,
        false,
        scale,
      );
    }
    const font = getComputedStyle(canvas).fontFamily || "system-ui";
    for (const star of visible.values()) {
      const { x, y, radius: r, movie, color, hub } = star;
      const active = lit.has(movie.key);
      ctx.save();
      circle(ctx, x, y, r);
      ctx.fillStyle = r * 2 < config.lod.thumbnail ? color : "#0b1a34";
      ctx.shadowColor = color;
      ctx.shadowBlur = (active ? 28 : hub ? 21 : 10) * dpr;
      ctx.fill();
      if (hub || active) ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      const detailed = r * 2 >= config.lod.poster;
      const image =
        r * 2 >= config.lod.thumbnail && movie.poster && POSTER_URL
          ? poster(movie.poster, detailed)
          : null;
      if (image) {
        const s = Math.min(image.naturalWidth, image.naturalHeight);
        ctx.drawImage(
          image,
          (image.naturalWidth - s) / 2,
          (image.naturalHeight - s) * 0.24,
          s,
          s,
          x - r,
          y - r,
          2 * r,
          2 * r,
        );
      } else if (r * 2 >= config.lod.thumbnail) {
        const glow = ctx.createRadialGradient(
          x,
          y - r * 0.5,
          0,
          x,
          y,
          r * 1.55,
        );
        glow.addColorStop(0, color);
        glow.addColorStop(1, "#020d25");
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = glow;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.font = `bold ${r * 0.87}px system-ui`;
        ctx.fillText(movie.title.slice(0, 1), x, y + r * 0.1);
      }
      if (detailed) {
        const fade = ctx.createLinearGradient(x, y, x, y + r);
        fade.addColorStop(0, "#00051500");
        fade.addColorStop(0.6, "#00051173");
        fade.addColorStop(1, "#000513e8");
        ctx.fillStyle = fade;
        ctx.fill();
      }
      if (selected && !active) {
        ctx.fillStyle = "#00051944";
        ctx.fill();
      }
      ctx.restore();
      const rim = ctx.createLinearGradient(
        x - r * 0.4,
        y - r,
        x + r * 0.5,
        y + r,
      );
      rim.addColorStop(0, "#f2fcff");
      rim.addColorStop(0.2, color);
      rim.addColorStop(0.7, active ? "#ffffff" : color);
      rim.addColorStop(1, color);
      ctx.strokeStyle = rim;
      ctx.lineWidth =
        Math.max(1, Math.min(3.5, r * 0.026)) + (active ? 1.6 : 0);
      ctx.stroke();
      if (movie.key === selected) {
        circle(ctx, x, y, r + 5);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = color;
        ctx.stroke();
      }
      if (detailed) drawTitle(ctx, star, frame.locale, font);
    }
    while (images.size > config.cache.images)
      images.delete(images.keys().next().value!);
  }
  /** Hit test the painted curves in CSS pixels, independent of screen density.
   * @example renderer.connectionAt(80, 105)
   */
  function connectionAt(x: number, y: number) {
    ctx.save();
    ctx.resetTransform();
    ctx.lineWidth = 14;
    const match = Array.from(paths).find(([, path]) =>
      ctx.isPointInStroke(path, x, y),
    );
    ctx.restore();
    return match?.[0];
  }
  return {
    paint,
    connectionAt,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      images.clear();
    },
  };
}

/**
 * Draw a soft sheath and bright curved filament below the posters. A glint at
 * the exposed midpoint marks each joint. @example drawLink(ctx,a,b,color,true,false,1)
 */
function drawLink(
  ctx: Context,
  a: DisplayStar,
  b: Point & { radius?: number; diameter: number },
  color: string,
  active: boolean,
  bridge: boolean,
  scale: number,
) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const bend = (dx * dy > 0 ? -1 : 1) * (bridge ? 0.18 : 0.4);
  const mx = (a.x + b.x) / 2 - dy * bend,
    my = (a.y + b.y) / 2 + dx * bend;
  const weight = Math.min(1.35, Math.max(0.65, scale));
  ctx.save();
  const path = new Path2D();
  path.moveTo(a.x, a.y);
  path.quadraticCurveTo(mx, my, b.x, b.y);
  ctx.shadowColor = color;
  ctx.shadowBlur = active ? 18 : 10;
  ctx.strokeStyle = color;
  ctx.lineWidth = (active ? 9 : bridge ? 6 : 3.4) * weight;
  ctx.stroke(path);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = active ? "white" : "#ffffffaa";
  ctx.lineWidth = (active ? 4 : bridge ? 2.6 : 1.3) * weight;
  ctx.stroke(path);
  const t = Math.min(
    0.78,
    Math.max(
      0.22,
      0.5 +
        (a.radius - (b.radius ?? b.diameter / 2)) / (2 * Math.hypot(dx, dy)),
    ),
  );
  const u = 1 - t;
  circle(
    ctx,
    u * u * a.x + 2 * u * t * mx + t * t * b.x,
    u * u * a.y + 2 * u * t * my + t * t * b.y,
    (active ? 4 : 2.6) * weight,
  );
  ctx.fillStyle = "white";
  ctx.shadowBlur = 7;
  ctx.fill();
  ctx.restore();
  return path;
}

/**
 * Balance titles across two lines, keeping the lower edge of each poster
 * legible without overlapping adjacent films. @example drawTitle(ctx,star,"uk","system-ui")
 */
function drawTitle(
  ctx: Context,
  { movie, x, y, radius: r }: DisplayStar,
  locale: string,
  font: string,
) {
  const title = movie.title.toLocaleUpperCase(locale);
  const fontSize = Math.max(9, Math.min(36, Math.round(r * 0.275)));
  const max = r * 1.83;
  ctx.save();
  ctx.font = `900 ${fontSize}px ${font}`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.fillStyle = "white";
  ctx.strokeStyle = "#000416c2";
  ctx.shadowColor = "#00030f";
  ctx.shadowBlur = 4;
  ctx.lineWidth = Math.max(2, fontSize * 0.22);
  let lines = [title];
  const measure = (text: string) => ctx.measureText(text).width;
  if (measure(title) > max) {
    let best = Infinity;
    for (let i = 1; i < title.length; i++) {
      if (title[i] !== " ") continue;
      const parts = [title.slice(0, i), title.slice(i + 1)];
      const length = Math.max(...parts.map(measure));
      if (length < best) {
        lines = parts;
        best = length;
      }
    }
  }
  lines.forEach((text, index) => {
    const baseline = y + r * 0.86 - (lines.length - 1 - index) * fontSize;
    if (measure(text) > max * 1.28) {
      while (text.length && measure(text + "…") > max * 1.2)
        text = text.slice(0, -1);
      text += "…";
    }
    ctx.strokeText(text, x, baseline, max);
    ctx.fillText(text, x, baseline, max);
  });
  ctx.restore();
}
