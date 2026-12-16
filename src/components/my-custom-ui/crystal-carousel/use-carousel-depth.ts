import { useEffect } from "react";
import type { CarouselApi } from "@/components/ui/carousel";

/**
 * Tracks signed distance from the focal point for equal-width, looping slides.
 * Updates CSS directly during dragging and autoplay without rerendering the cards.
 * @example
 * useCarouselDepth(api); // --offset is -1 on the left and 0 at focus
 */
export function useCarouselDepth(api: CarouselApi) {
  useEffect(() => {
    if (!api) return;

    const update = () => {
      const slides = api.slideNodes();
      const count = slides.length;
      const loop = api.internalEngine().options.loop;
      const position = api.scrollProgress() * (loop ? count : count - 1);

      slides.forEach((slide, index) => {
        const distance = index - position;
        const offset = loop
          ? distance - Math.round(distance / count) * count
          : distance;
        const hidden = Math.abs(offset) >= 1.48;
        if (hidden && slide.inert) return;
        slide.inert = hidden;
        slide.style.setProperty("--offset", offset.toFixed(4));
      });
    };

    update();
    api.on("scroll", update).on("reInit", update);
    return () => {
      api.off("scroll", update).off("reInit", update);
    };
  }, [api]);
}
