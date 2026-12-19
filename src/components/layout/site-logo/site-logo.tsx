"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import styles from "./site-logo.module.css";

type Props = { label: string; children?: ReactNode };

export function SiteLogo({ label, children }: Props) {
  const [pulse, setPulse] = useState(0);

  return (
    <Link
      href="/"
      aria-label={label}
      className={`${styles.link} ts-radius-md ts-focus-ring flex shrink-0 items-center gap-3`}
      onClick={() => setPulse((count) => count + 1)}
    >
      <span aria-hidden="true" className={styles.logo}>
        <span className={styles.letters} />
        {pulse > 0 && <span key={pulse} className={styles.pulse} />}
      </span>
      {children}
    </Link>
  );
}
