"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import styles from "./centered-modal.module.css";

type Props = Omit<ComponentPropsWithoutRef<typeof DialogContent>, "title"> & {
  title: ReactNode;
  titleClassName?: string;
  closeLabel: string;
};

/**
 * Keeps the dialog's fade and zoom centered. Render inside a Dialog so the
 * caller can use either a trigger or controlled open state.
 * @example <CenteredModalContent title={t("search")} closeLabel={t("close")} titleClassName="sr-only">{children}</CenteredModalContent>
 */
export function CenteredModalContent({
  title,
  titleClassName,
  className,
  children,
  ...props
}: Props) {
  return (
    <DialogContent
      aria-describedby={undefined}
      className={cn(styles.content, className)}
      {...props}
    >
      <DialogTitle className={titleClassName}>{title}</DialogTitle>
      {children}
    </DialogContent>
  );
}
