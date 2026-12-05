import { cn } from "@/lib/utils";

export function ArchitecturalDivider({
  children,
  className,
  rightClassName,
  fade = "right",
  showLeft = true,
}: {
  children: React.ReactNode;
  className?: string;
  rightClassName?: string;
  fade?: "right" | "both";
  showLeft?: boolean;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      {showLeft && (
        <span
          aria-hidden="true"
          className={cn(
            "ts-divider-horizontal ts-line-lit hidden max-w-16 flex-1 [--ts-lit-at:82%] [--ts-lit-size:22%] sm:block",
            fade === "right" &&
              "[--ts-gradient-line:linear-gradient(to_right,transparent,var(--ts-border-strong)_65%,var(--ts-border-illuminated))]",
          )}
        />
      )}
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "ts-divider-horizontal ts-line-lit min-w-5 flex-1 [--ts-lit-at:35%] [--ts-lit-size:14%]",
          fade === "right" &&
            "[--ts-gradient-line:linear-gradient(to_right,var(--ts-border-illuminated),var(--ts-border-strong)_35%,transparent)]",
          rightClassName,
        )}
      />
    </div>
  );
}
