"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Standby } from "./standby";
import styles from "./standby.module.css";

/**
 * Paint the tournament before the client-only theme provider can mount.
 * Load the matching CSS background early, then hand off to the route when
 * the layout and artwork are ready. A failed image must not block the page.
 * @example <TournamentPrelude title={t("title")} label={t("standBy")} />
 */
export function TournamentPrelude(props: React.ComponentProps<typeof Standby>) {
  const path = usePathname();
  if (path !== "/movie-tournament") return null;
  return <Prelude {...props} />;
}

function Prelude(props: React.ComponentProps<typeof Standby>) {
  const [pending, setPending] = useState(true);
  return (
    <div className={styles.prelude} data-pending={pending}>
      <picture hidden>
        <source
          media="(max-width: 767px), (max-height: 519px)"
          srcSet="/static/movie-tournament/foyer-mobile.webp"
        />
        <Image
          src="/static/movie-tournament/foyer.webp"
          alt=""
          fill
          unoptimized
          loading="eager"
          fetchPriority="high"
          onLoad={() => setPending(false)}
          onError={() => setPending(false)}
        />
      </picture>
      <Standby {...props} />
    </div>
  );
}
