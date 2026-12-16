import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        /* Previous styles:
        "dark:bg-main-dark-bg flex h-9 w-full min-w-0 rounded-md border border-neutral-200 bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-neutral-900 selection:text-neutral-50 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-neutral-950 placeholder:text-neutral-500 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:border-neutral-800 dark:selection:bg-neutral-50 dark:selection:text-neutral-900 dark:file:text-neutral-50 dark:placeholder:text-neutral-400",
        "dark:focus-visible:border-neutral-300",
        "aria-invalid:border-red-500dark:dark:aria-invalid:ring-red-900/40 aria-invalid:ring-red-500/20 dark:aria-invalid:border-red-900 dark:aria-invalid:ring-red-500/40",
        */
        "ts-surface-inset ts-interactive ts-transition-interactive text-ts-fg selection:bg-ts-accent selection:text-ts-accent-fg file:text-ts-fg placeholder:text-ts-fg-muted flex h-9 w-full min-w-0 px-3 py-1 text-base outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none md:text-sm",
        "aria-invalid:border-ts-destructive aria-invalid:hover:border-ts-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
