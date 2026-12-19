import { ReelCrest } from "../reel-crest";
import cinema from "../cinema.module.css";
import styles from "./standby.module.css";

export function Standby({ title, label }: { title: string; label: string }) {
  return (
    <div className={cinema.cinema}>
      <div role="status" className={styles.screen}>
        <div aria-hidden="true" className={styles.crest}>
          <ReelCrest />
        </div>
        <p className={styles.title}>{title}</p>
        <p className={styles.label}>{label}</p>
        <div className={styles.lights} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
