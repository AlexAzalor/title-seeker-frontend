import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import styles from "./service-bell.module.css";

export function ServiceBell({ onRing }: { onRing: () => void }) {
  const t = useTranslations("MovieTournament");
  const audio = useRef<HTMLAudioElement>(null);
  const [strike, setStrike] = useState(0);

  function ring() {
    onRing();
    setStrike((count) => count + 1);
    const bell = audio.current;
    if (bell) {
      bell.currentTime = 0;
      // Interrupted or blocked playback should never prevent randomization.
      void bell.play()?.catch(() => {});
    }
  }

  return (
    <>
      <Button
        variant="transparent"
        type="button"
        className={styles.bell}
        aria-label={t("randomizeSettings")}
        onClick={ring}
      >
        {strike > 0 && (
          <span key={strike} className={styles.ripple} aria-hidden />
        )}
      </Button>
      <audio
        ref={audio}
        src="/static/movie-tournament/service-bell.wav"
        preload="auto"
      />
    </>
  );
}
