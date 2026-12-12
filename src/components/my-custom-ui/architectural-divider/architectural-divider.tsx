import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./architectural-divider.module.css";

/**
 * A single luminous charge becomes an outgoing stream.
 * Example: <EnergyLine left className="absolute right-full top-1/2 w-32 max-w-32 -translate-y-1/2 mr-2" />
 */
function EnergyLine({
  className,
  left = false,
  fadeBoth = false,
}: {
  className?: string;
  left?: boolean;
  fadeBoth?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        styles.line,
        "relative",
        left ? "hidden max-w-16 flex-1 sm:block" : "min-w-5 flex-1",
        left && styles.left,
        fadeBoth && styles.fadeBoth,
        className,
      )}
    >
      <span className={styles.optics}>
        <span className={styles.channel} />
        <span className={styles.field}>
          <span className={styles.track}>
            <span className={styles.packet} />
          </span>
        </span>
      </span>
    </span>
  );
}

export function ArchitecturalDivider({
  children,
  className,
  leftClassName,
  rightClassName,
  fade = "right",
  showLeft = true,
}: {
  children: ReactNode;
  className?: string;
  leftClassName?: string;
  rightClassName?: string;
  fade?: "right" | "both";
  showLeft?: boolean;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      {showLeft && (
        <EnergyLine left fadeBoth={fade === "both"} className={leftClassName} />
      )}
      {children}
      <EnergyLine fadeBoth={fade === "both"} className={rightClassName} />
    </div>
  );
}
