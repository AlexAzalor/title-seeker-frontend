import { AuroraCanvas } from "./aurora-canvas";
import { ParticlesLayer } from "./particles-layer";

/**
 * The single, persistent application background. Mounted once in the root
 * layout, so it is never remounted on client-side navigation.
 *
 * Layers, back to front:
 *  1. static CSS fallback (base environment, shown until/unless WebGL renders)
 *  2. Aurora canvas (base environment, distant atmosphere, Aurora ribbons)
 *  3. particles
 * The application interface sits above this container.
 */
export function AppBackground() {
  return (
    <div
      aria-hidden="true"
      data-ts-background
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden [contain:strict]"
    >
      <div className="ts-background-fallback absolute inset-0" />
      <AuroraCanvas />
      <ParticlesLayer />
    </div>
  );
}
