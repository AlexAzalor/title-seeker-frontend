import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { ReelCrest } from "../reel-crest";
import styles from "./entrance.module.css";

function Door() {
  return (
    <div className={styles.door}>
      <div className={styles.glass}>
        <div className={styles.fan} />
      </div>
      <div className={styles.handle} />
    </div>
  );
}

/**
 * Mount the doors around the entire cinema so switching tournament views
 * never restarts the entrance. The exit uses the same doors and navigation timer.
 * @example <Entrance><MovieTournament {...props} /></Entrance>
 */
export function Entrance({
  children,
  exitDuration,
}: {
  children: React.ReactNode;
  exitDuration?: number;
}) {
  const t = useTranslations("MovieTournament");
  const leaving = exitDuration !== undefined;
  return (
    <div
      className={styles.entrance}
      data-leaving={leaving}
      style={
        leaving
          ? ({ "--departure": `${exitDuration}ms` } as CSSProperties)
          : undefined
      }
    >
      <div className={styles.foyer} inert={leaving}>
        {children}
      </div>
      <div className={styles.threshold} aria-hidden="true">
        <div className={styles.doors}>
          <Door />
          <Door />
        </div>
      </div>
      {leaving && (
        <div role="status" className={styles.farewell}>
          <ReelCrest />
          <p>{t("farewell")}</p>
        </div>
      )}
    </div>
  );
}
