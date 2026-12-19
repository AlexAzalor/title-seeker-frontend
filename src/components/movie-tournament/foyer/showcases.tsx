import Image from "next/image";
import { useState } from "react";
import type { MovieDetailOut } from "@/orval_api/model";
import styles from "./foyer.module.css";

function Showcase({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={styles.showcase} data-loaded={loaded}>
      <Image
        src={src}
        alt=""
        width={400}
        height={580}
        sizes="7vw"
        onLoad={(event) => setLoaded(event.currentTarget.naturalWidth > 0)}
        onError={() => setLoaded(false)}
      />
    </div>
  );
}

/**
 * Fit two decorative pool previews into the brass cases. The original
 * illustrations remain visible until the respective poster has loaded.
 * @example <Showcases movies={bracket.round} posterUrl={posterUrl} />
 */
export function Showcases({
  movies,
  posterUrl,
}: {
  movies?: MovieDetailOut[];
  posterUrl?: string;
}) {
  if (!posterUrl || !movies) return null;
  return (
    <div className={styles.showcases} aria-hidden>
      {movies
        .filter((movie) => movie.poster)
        .slice(0, 2)
        .map((movie) => (
          <Showcase
            key={movie.key}
            src={`${posterUrl}/posters/${movie.poster}`}
          />
        ))}
    </div>
  );
}
