"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      /* Previous: "peer h-4 w-4 shrink-0 rounded-sm border border-neutral-200 border-neutral-900 ring-offset-white focus-visible:ring-2 ... data-[state=checked]:bg-neutral-900 data-[state=checked]:text-neutral-50 dark:border-neutral-50 ... dark:data-[state=checked]:bg-neutral-50 dark:data-[state=checked]:text-neutral-900" */
      "ts-surface-inset ts-radius-xs ts-focus-ring ts-transition-border peer data-[state=checked]:text-ts-accent-fg data-[state=indeterminate]:text-ts-accent-fg h-4 w-4 shrink-0 hover:[--ts-border-current:var(--ts-border-hover)] disabled:cursor-not-allowed disabled:opacity-[var(--ts-state-disabled-opacity)] data-[state=checked]:[--ts-border-current:var(--ts-accent-hover)] data-[state=checked]:[--ts-surface-layer:var(--ts-accent-gradient)] data-[state=indeterminate]:[--ts-surface-layer:var(--ts-accent-gradient)]",
      className,
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex items-center justify-center text-current")}
    >
      <Check className="h-3 w-3" strokeWidth={3} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
