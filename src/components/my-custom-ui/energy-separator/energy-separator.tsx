import { cn } from "@/lib/utils";
import "./energy-separator.css";
/**
 * Continuous animated energy separator.
 *
 * Usage:
 * <EnergySeparator />
 * <EnergySeparator reverse />
 * <EnergySeparator className="[--ts-flow-duration:45s]" />
 */
export function EnergySeparator({
  className,
  reverse = false,
  animated = true,
}: {
  className?: string;
  reverse?: boolean;
  animated?: boolean;
}) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cn(
        "ts-energy-flow separator",
        reverse && "[--ts-flow-direction:reverse]",
        !animated && "ts-energy-flow-static",
        className,
      )}
    >
      <div aria-hidden="true" className="ts-energy-flow-track">
        <span className="ts-energy-flow-layer ts-energy-flow-aura" />
        <span className="ts-energy-flow-layer ts-energy-flow-bloom" />
        <span className="ts-energy-flow-layer ts-energy-flow-halo" />
        <span className="ts-energy-flow-layer ts-energy-flow-body" />
        <span className="ts-energy-flow-layer ts-energy-flow-core" />
      </div>
    </div>
  );
}
