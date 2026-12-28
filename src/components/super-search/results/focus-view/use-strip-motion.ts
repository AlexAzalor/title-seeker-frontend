import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

/**
 * Reveal a new selection only when needed. Native scrolling keeps touch and
 * trackpad momentum while the list grows. Mouse drags use relative distances
 * so prepending a page during a drag does not change the pointer's anchor.
 * @example useStripMotion(viewport, selected, position)
 */
export function useStripMotion(
  viewport: RefObject<HTMLDivElement | null>,
  selected: RefObject<HTMLButtonElement | null>,
  position: number,
) {
  const initial = useRef(true);

  useLayoutEffect(() => {
    const area = viewport.current;
    const button = selected.current;
    if (!area || !button) return;
    const bounds = area.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      area.scrollBy({
        left: (item.left + item.right - bounds.left - bounds.right) / 2,
        behavior:
          initial.current ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
      });
    }
    initial.current = false;
  }, [viewport, selected, position]);

  useEffect(() => {
    const area = viewport.current;
    if (!area) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let remaining = 0;
    let frame = 0;
    let pointer: number | undefined;
    let x = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      remaining = frame = 0;
    };
    const tick = () => {
      const distance =
        Math.abs(remaining) < 4 ? remaining : Math.round(remaining * 0.25);
      area.scrollLeft += distance;
      remaining -= distance;
      frame = remaining ? requestAnimationFrame(tick) : 0;
    };
    const wheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)
      )
        return;
      const end = area.scrollWidth - area.clientWidth;
      if (event.deltaY > 0 ? area.scrollLeft >= end - 1 : area.scrollLeft <= 0)
        return;
      event.preventDefault();
      const unit =
        event.deltaMode === 2
          ? area.clientWidth
          : event.deltaMode === 1
            ? 16
            : 1;
      const delta = event.deltaY * unit;
      if (reduced.matches) {
        area.scrollLeft += delta;
        return;
      }
      if (remaining * delta < 0) stop();
      remaining += delta;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const down = (event: PointerEvent) => {
      stop();
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      pointer = event.pointerId;
      x = event.clientX;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      if (!event.buttons) {
        pointer = undefined;
        return;
      }
      if (!area.hasPointerCapture(pointer)) {
        if (Math.abs(event.clientX - x) < 5) return;
        area.setPointerCapture(pointer);
      }
      area.scrollLeft += x - event.clientX;
      x = event.clientX;
    };
    const release = () => {
      pointer = undefined;
    };
    area.addEventListener("wheel", wheel, { passive: false });
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerup", release);
    area.addEventListener("pointercancel", release);
    return () => {
      stop();
      area.removeEventListener("wheel", wheel);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerup", release);
      area.removeEventListener("pointercancel", release);
    };
  }, [viewport]);
}
