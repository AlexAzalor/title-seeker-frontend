"use client";

import { useEffect, useRef, useState } from "react";
import Particles from "@/components/Particles";
import { readParticleTheme, type ParticleTheme } from "./background-tokens";

// Sparse on purpose: most dots are 1-2px, a few blurred ones sit in the foreground
const PARTICLE_COUNT = 480;
const THEME_FADE_MS = 250;

const sameTheme = (a: ParticleTheme | null, b: ParticleTheme) =>
  !!a &&
  a.opacity === b.opacity &&
  a.twinkle === b.twinkle &&
  a.colors.join() === b.colors.join();

/**
 * Adapts the existing WebGL `Particles` component to the new background:
 * colours and opacity come from the Stage 1 particle tokens, and a theme change
 * fades the particles out and back in around the palette swap (~500ms total).
 */
export function ParticlesLayer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<ParticleTheme | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let applied: ParticleTheme | null = null;
    let swapTimer: ReturnType<typeof setTimeout> | undefined;

    const sync = () => {
      const next = readParticleTheme(container);
      if (!next || sameTheme(applied, next)) return;
      const first = applied === null;
      applied = next;
      clearTimeout(swapTimer);
      container.getAnimations().forEach((animation) => animation.cancel());

      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (first || reduce) {
        setTheme(next);
        return;
      }

      // Web Animations are not suppressed by next-themes' disableTransitionOnChange
      const fadeOut = container.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: THEME_FADE_MS,
        easing: "ease-in-out",
        fill: "forwards",
      });
      swapTimer = setTimeout(() => {
        setTheme(next);
        container.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: THEME_FADE_MS,
          easing: "ease-in-out",
        });
        fadeOut.cancel();
      }, THEME_FADE_MS);
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });

    return () => {
      observer.disconnect();
      clearTimeout(swapTimer);
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0">
      {theme && (
        <Particles
          particleColors={theme.colors}
          opacity={theme.opacity}
          twinkle={theme.twinkle}
          particleCount={PARTICLE_COUNT}
          particleSpread={12}
          particleBaseSize={40}
          sizeRandomness={0.8}
          maxDiameter={4}
          depthOfField={0.06}
          maxBlur={3}
          glow={0.4}
          speed={0.05}
          drift="up"
          driftSpeed={0.025}
          disableRotation
          moveParticlesOnHover={false}
          clickBurst={false}
          pixelRatio={1.5}
          maxFps={30}
        />
      )}
    </div>
  );
}
