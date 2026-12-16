"use client";

import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";

const Switch = React.memo(
  React.forwardRef<
    React.ElementRef<typeof SwitchPrimitives.Root>,
    React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
  >(({ className, ...props }, ref) => (
    <SwitchPrimitives.Root
      className={cn(
        /* Previous: "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors ... data-[state=checked]:bg-neutral-900 data-[state=unchecked]:bg-neutral-200 ... dark:data-[state=checked]:bg-neutral-50 dark:data-[state=unchecked]:bg-neutral-800" */
        "ts-surface-inset ts-radius-full ts-focus-ring ts-transition-interactive peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center disabled:cursor-not-allowed disabled:opacity-[var(--ts-state-disabled-opacity)] data-[state=checked]:[--ts-border-current:var(--ts-accent-hover)] data-[state=checked]:[--ts-surface-layer:var(--ts-accent-gradient)]",
        className,
      )}
      {...props}
      ref={ref}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          /* Previous: "pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 dark:bg-neutral-950" */
          "bg-ts-fg-secondary pointer-events-none mx-[2px] block h-[18px] w-[18px] rounded-full shadow-md transition-transform duration-[var(--ts-duration-default)] ease-[var(--ts-ease-smooth)] data-[state=checked]:translate-x-5 data-[state=checked]:bg-white data-[state=unchecked]:translate-x-0 motion-reduce:transition-none",
        )}
      />
    </SwitchPrimitives.Root>
  )),
);
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
