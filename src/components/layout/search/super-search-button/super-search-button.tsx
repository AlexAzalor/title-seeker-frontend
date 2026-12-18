import Link from "next/link";

import { Button } from "@/components/ui/button";
import styles from "./super-search-button.module.css";

function CornerLights() {
  return (
    <svg
      className={styles.corners}
      viewBox="0 0 10 34"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M1 8V5L5 1H9M1 26V29L5 33H9" />
    </svg>
  );
}

export function SuperSearchButton({ label }: { label: string }) {
  return (
    <Button asChild variant="ghost" className={styles.button}>
      <Link href="/super-search" aria-label={label}>
        <span className={styles.frame} aria-hidden="true">
          <span className={styles.lights}>
            <CornerLights />
            <CornerLights />
          </span>
        </span>
        <svg
          aria-hidden="true"
          className={styles.sliders}
          viewBox="0 0 24 22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M1 4H23M1 11H23M1 18H23" />
          <circle cx="12" cy="4" r="2.6" />
          <circle cx="16" cy="11" r="2.6" />
          <circle cx="8" cy="18" r="2.6" />
        </svg>
        <span className={styles.label}>{label}</span>
      </Link>
    </Button>
  );
}
