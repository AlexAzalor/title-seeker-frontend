import { useTranslations } from "next-intl";
import { ReelCrest } from "../reel-crest";
import styles from "./intermission.module.css";

export function Intermission({ roundName }: { roundName: string }) {
  const t = useTranslations("MovieTournament");

  // The live heading in the hall already announces the new round.
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={styles.curtain} />
      <div className={styles.curtain} />
      <div className={styles.titleCard}>
        <ReelCrest />
        <p className={styles.label}>{t("intermission")}</p>
        <p className={styles.title}>{roundName}</p>
        <svg viewBox="-160 -14 320 28" fill="currentColor">
          <path d="M-160 0 -30 -1.5V1.5ZM160 0 30 -1.5V1.5ZM-25 0l5 -4 5 4 -5 4ZM25 0l-5 -4 -5 4 5 4Z" />
          <path d="M0 -13 3 -3 11 0 3 3 0 13 -3 3 -11 0 -3 -3Z" />
        </svg>
      </div>
    </div>
  );
}
