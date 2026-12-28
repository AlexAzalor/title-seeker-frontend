import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { config } from "./config";
import type { Point } from "./layout";

const initial = { x: 0, y: 0, zoom: 1 };
const { minZoom, maxZoom, zoomStep } = config;

/**
 * Use the midpoint for two-finger panning and the span for pinch zoom.
 * A single pointer has zero span and only pans.
 * @example const { x, y, span } = gesture(pointers.current)
 */
function gesture(pointers: Map<number, Point>) {
  const [a, b] = pointers.values();
  if (!b) return { ...a, span: 0 };
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    span: Math.hypot(a.x - b.x, a.y - b.y),
  };
}

/**
 * Keep the location under the cursor or pinch midpoint stationary while
 * zooming. Capture gestures on the map and
 * suppress the synthetic click after dragging the map.
 * @example const { viewport, camera, handlers, reset } = useMapCamera()
 */
export function useMapCamera() {
  const viewport = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [camera, setCamera] = useState(initial);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const animation = useRef(0);
  const cancel = () => cancelAnimationFrame(animation.current);
  /** Smoothly center the core unless motion is reduced. @example flyTo(3) */
  function flyTo(target: number, x = 0, y = 0) {
    cancel();
    const zoom = Math.min(maxZoom, Math.max(minZoom, target));
    const start = performance.now();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCamera({ x, y, zoom });
      return;
    }
    function step(now: number) {
      const time = Math.max(0, Math.min(1, (now - start) / config.motionMs));
      const ease = 1 - (1 - time) ** 3;
      setCamera({
        x: camera.x + (x - camera.x) * ease,
        y: camera.y + (y - camera.y) * ease,
        zoom: camera.zoom + (zoom - camera.zoom) * ease,
      });
      if (time < 1) animation.current = requestAnimationFrame(step);
    }
    animation.current = requestAnimationFrame(step);
  }

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let initialSize = true;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) {
        clearTimeout(timer);
        const resize = () => {
          cancel();
          setSize({ width, height });
          setCamera(initial);
        };
        if (initialSize) resize();
        else timer = setTimeout(resize, config.resizeDelay);
        initialSize = false;
      }
    });
    observer.observe(viewport.current!);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      cancel();
    };
  }, []);

  const move = useCallback(
    (factor: number, from: Point, to = from) => {
      cancel();
      setCamera((current) => {
        const zoom = Math.max(
          minZoom,
          Math.min(maxZoom, current.zoom * factor),
        );
        const offset = (axis: "x" | "y", length: number) => {
          const limit = (length * zoom) / 2;
          const value =
            to[axis] + (current[axis] - from[axis]) * (zoom / current.zoom);
          return Math.min(limit, Math.max(-limit, value));
        };
        return {
          zoom,
          x: offset("x", size.width),
          y: offset("y", size.height),
        };
      });
    },
    [size],
  );

  useEffect(() => {
    const element = viewport.current!;
    function wheel(event: WheelEvent) {
      event.preventDefault();
      const bounds = element.getBoundingClientRect();
      const delta = event.deltaY * (event.deltaMode ? 16 : 1);
      move(Math.exp(-Math.max(-0.3, Math.min(0.3, delta * 0.002))), {
        x: event.clientX - bounds.left - bounds.width / 2,
        y: event.clientY - bounds.top - bounds.height / 2,
      });
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [move]);

  function point(event: PointerEvent) {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left - bounds.width / 2,
      y: event.clientY - bounds.top - bounds.height / 2,
    };
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || pointers.current.size >= 2) return;
    cancel();
    event.currentTarget.setPointerCapture(event.pointerId);
    moved.current = pointers.current.size > 0;
    pointers.current.set(event.pointerId, point(event));
  }

  function onPointerMove(event: PointerEvent) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const before = gesture(active);
    const next = point(event);
    if (!moved.current && Math.hypot(next.x - before.x, next.y - before.y) < 5)
      return;
    moved.current = true;
    setDragging(true);
    active.set(event.pointerId, next);
    const after = gesture(active);
    move(
      before.span && after.span ? after.span / before.span : 1,
      before,
      after,
    );
  }

  function release(event: PointerEvent) {
    pointers.current.delete(event.pointerId);
    if (!pointers.current.size) setDragging(false);
  }

  const zoomIn = () => move(zoomStep, initial);
  const zoomOut = () => move(1 / zoomStep, initial);
  const reset = () => flyTo(1);

  function onKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const keys: Record<string, () => void> = {
      "+": zoomIn,
      "=": zoomIn,
      "-": zoomOut,
      "0": reset,
      ArrowLeft: () => move(1, initial, { x: 60, y: 0 }),
      ArrowRight: () => move(1, initial, { x: -60, y: 0 }),
      ArrowUp: () => move(1, initial, { x: 0, y: 60 }),
      ArrowDown: () => move(1, initial, { x: 0, y: -60 }),
    };
    if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      keys[event.key]();
    }
  }

  return {
    viewport,
    size,
    camera,
    dragging,
    flyTo,
    zoomIn,
    zoomOut,
    reset,
    atMin: camera.zoom === minZoom,
    atMax: camera.zoom === maxZoom,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
      onLostPointerCapture: release,
      onKeyDown,
      onClickCapture(event: React.MouseEvent) {
        if (moved.current && event.detail) event.preventDefault();
      },
    },
  };
}
