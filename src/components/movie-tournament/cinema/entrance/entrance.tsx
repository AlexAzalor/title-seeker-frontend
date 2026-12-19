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
 * never restarts the entrance. The prelude holds the animation during load.
 * @example <Entrance><MovieTournament {...props} /></Entrance>
 */
export function Entrance({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.entrance}>
      <div className={styles.foyer}>{children}</div>
      <div className={styles.threshold} aria-hidden="true">
        <div className={styles.doors}>
          <Door />
          <Door />
        </div>
      </div>
    </div>
  );
}
