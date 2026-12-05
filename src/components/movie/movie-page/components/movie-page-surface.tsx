import { cn } from "@/lib/utils";
import { ArchitecturalDivider } from "@/components/my-custom-ui/architectural-divider/architectural-divider";
import { IlluminatedSurface } from "@/components/my-custom-ui/illuminated-surface/illuminated-surface";

export function MoviePageSurface({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "text-ts-fg relative isolate rounded-[var(--ts-radius-xl)]",
        className,
      )}
    >
      <IlluminatedSurface />
      <div className="relative z-10 min-w-0">{children}</div>
    </section>
  );
}

export function MoviePageSectionHeading({
  children,
  className,
  hasLeftDivider,
}: {
  children: React.ReactNode;
  className?: string;
  hasLeftDivider?: boolean;
}) {
  return (
    <ArchitecturalDivider className={className} showLeft={!!hasLeftDivider}>
      <h2 className="ts-section-marker min-w-0 text-lg font-semibold">
        {children}
      </h2>
    </ArchitecturalDivider>
  );
}
