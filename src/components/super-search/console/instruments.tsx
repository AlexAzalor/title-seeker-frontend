import { useTranslations } from "next-intl";
import styles from "./search.module.css";

export function Frame() {
  return (
    <div aria-hidden="true" className={styles.frame}>
      {[0, 1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 48 48" fill="none">
          <path
            d="M0 24 24 0H48L29 5 5 29 0 48Z"
            fill="var(--ts-facet-ice)"
            opacity=".45"
          />
          <path d="M0 25 25 0H48M2 28 28 2" stroke="var(--ts-facet-light)" />
          <path d="M9 39V27L27 9H39" stroke="currentColor" strokeWidth="3" />
        </svg>
      ))}
      <i />
      <i />
    </div>
  );
}

export function OrbitGlobe() {
  return (
    <svg
      className={styles.globe}
      viewBox="0 0 340 160"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <g transform="translate(170 80)">
        <g strokeWidth=".75" opacity=".65">
          <circle r="57" />
          {[-3, -2, -1, 0, 1, 2, 3].map((n) => (
            <ellipse
              key={n}
              cy={n * 14}
              rx={Math.sqrt(57 ** 2 - (n * 14) ** 2)}
              ry="5"
            />
          ))}
          {[14, 28, 40, 50, 55].map((r) => (
            <ellipse key={r} rx={r} ry="57" />
          ))}
          <path d="M0 -57V57" />
        </g>
        <g transform="rotate(-18)" strokeWidth=".85">
          <ellipse rx="167" ry="33" opacity=".6" />
          <ellipse rx="140" ry="49" opacity=".4" transform="rotate(-8)" />
          <ellipse rx="150" ry="18" opacity=".9" />
          <g className={styles.satellites}>
            <circle r="4" />
            <circle r="3" />
            <circle r="2" />
          </g>
        </g>
      </g>
    </svg>
  );
}

export function SearchRadar() {
  return (
    <svg
      viewBox="-50 -50 100 100"
      className={styles.radar}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle r="45" strokeDasharray="1 4.89" strokeWidth="4" />
      <circle r="40" />
      <g opacity=".45">
        <circle r="26" />
        <circle r="13" />
        <path d="M-40 0H40M0 -40V40" />
      </g>
      <g className={styles.beam}>
        <path
          d="M0 0V-40A40 40 0 0 1 40 0Z"
          stroke="none"
          opacity=".17"
          fill="currentColor"
        />
        <path d="M0 0H40" strokeWidth="2" />
      </g>
      <g fill="currentColor">
        <circle r="3" />
        <circle cx="-20" cy="-17" r="2.5" />
        <circle cx="13" cy="10" r="2" />
      </g>
    </svg>
  );
}

export function SearchLoading() {
  const t = useTranslations("SuperSearch");
  return (
    <div className={styles.pending} role="status">
      <SearchRadar />
      {t("scanning")}
    </div>
  );
}
