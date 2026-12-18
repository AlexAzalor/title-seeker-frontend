import { CirclePlus, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import styles from "./owner-actions.module.css";

/**
 * Draws the bevel at the fixed-size end of a prism. The right action mirrors
 * this cap so that longer translations only stretch the flat glass between cuts.
 * @example <PrismEnd />
 */
function PrismEnd() {
  return (
    <svg aria-hidden="true" className={styles.end} viewBox="0 0 28 46">
      <path
        d="M0 10 10 0 12 3 3 13 3 33 12 43 10 46 0 36Z"
        fill="currentColor"
        opacity=".35"
      />
      <path
        d="M0 10 10 0 3 13ZM0 36 3 33 10 46Z"
        fill="currentColor"
        opacity=".55"
      />
      <path
        d="M10 0 5 13 26 3 12 3ZM10 46 5 33 26 43 12 43Z"
        fill="currentColor"
        opacity=".58"
      />
      <path d="M12 3 26 3 5 13Z" fill="var(--ts-facet-light)" opacity=".48" />
      <path
        d="M0 10 3 13 12 3H26M0 36 3 33 12 43H26M3 13V33M10 0 0 10V36L10 46"
        fill="none"
        stroke="currentColor"
        strokeWidth=".65"
      />
    </svg>
  );
}

export function OwnerActions() {
  const t = useTranslations("HomePage");

  return (
    <div className={styles.pair}>
      <Button asChild variant="ghost" className={styles.action}>
        <Link href="/owner/add-movie">
          <PrismEnd />
          <CirclePlus aria-hidden="true" strokeWidth={1.7} />
          {t("addMovie")}
        </Link>
      </Button>
      <Button asChild variant="ghost" className={styles.action}>
        <Link
          href="/owner/quick-add-movie"
          aria-label={t("quickAdd")}
          title={t("quickAdd")}
        >
          <PrismEnd />
          <Zap aria-hidden="true" strokeWidth={1.7} />
          <span>{t("quickAdd")}</span>
        </Link>
      </Button>
    </div>
  );
}
