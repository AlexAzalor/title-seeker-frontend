import Link from "next/link";
import { useTranslations } from "next-intl";
import { useId } from "react";

import { Button } from "@/components/ui/button";
import styles from "./tournament-ticket.module.css";

function GoldCup() {
  const gold = useId();
  const foil = `url(#${gold})`;

  return (
    <svg aria-hidden="true" viewBox="0 0 52 38" className={styles.cup}>
      <defs>
        <linearGradient id={gold}>
          <stop stopColor="var(--bronze)" />
          <stop offset=".18" stopColor="var(--gold)" />
          <stop offset=".33" stopColor="var(--shine)" />
          <stop offset=".52" stopColor="var(--gold)" />
          <stop offset=".9" stopColor="var(--bronze)" />
          <stop offset="1" stopColor="var(--gold)" />
        </linearGradient>
      </defs>
      <g stroke="var(--gold)" strokeWidth=".35" opacity=".3">
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d="M26 31V6"
            transform={`rotate(${i * 9 - 90} 26 31)`}
          />
        ))}
      </g>
      <g transform="translate(14 9)" strokeLinejoin="round">
        <path
          d="M6 4H1Q1 12 8 13M18 4H23Q23 12 16 13"
          fill="none"
          stroke={foil}
          strokeWidth="1.5"
        />
        <path
          fill={foil}
          d="M5 2H19Q19 13 13 14C13 18 14 19 17 19L18 22H6L7 19C10 19 11 18 11 14Q5 13 5 2Z"
        />
        <rect x="4.5" y="1" width="15" height="1.6" rx=".8" fill={foil} />
        <path
          d="M5 1.4H19M7 19.5H17M6 21.5H18"
          stroke="var(--shine)"
          strokeWidth=".45"
          opacity=".8"
        />
        <path
          d="M5 2.6H19M10 14H14M6 21H18"
          stroke="var(--bronze)"
          strokeWidth=".65"
        />
      </g>
    </svg>
  );
}

export function TournamentTicket() {
  const t = useTranslations("MovieTournament");

  return (
    <Button asChild variant="ghost" className={styles.ticket}>
      <Link href="/movie-tournament" aria-label={t("title")}>
        <span aria-hidden="true" className={styles.paper}>
          <span className={styles.inlay} />
        </span>
        <span className={styles.stub}>
          <GoldCup />
        </span>
        <span className={styles.title}>{t("title")}</span>
      </Link>
    </Button>
  );
}
