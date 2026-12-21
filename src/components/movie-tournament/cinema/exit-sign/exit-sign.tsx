import Link from "next/link";
import { useTranslations } from "next-intl";
import styles from "./exit-sign.module.css";

export function ExitSign({ onExit }: { onExit: () => void }) {
  const t = useTranslations("MovieTournament");
  const home = useTranslations("HomePage");
  const destination = t("exitToHome", { site: home("title") });

  return (
    <Link
      href="/"
      className={styles.sign}
      aria-label={destination}
      title={destination}
      onNavigate={(event) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          return;
        event.preventDefault();
        onExit();
      }}
    >
      <svg viewBox="0 0 32 20" aria-hidden="true" fill="currentColor">
        <path d="M0 10 13 0v6H29l3 3H10V6l-5 4 5 4v-3h22l-3 3H13v6Z" />
      </svg>
      {t("exitSign")}
    </Link>
  );
}
