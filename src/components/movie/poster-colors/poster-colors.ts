import type { CSSProperties } from "react";
import type { PosterPalette } from "@/orval_api/model";

type PosterStyle = CSSProperties &
  Record<`--poster-${keyof PosterPalette}`, string>;

/** Apply the API palette to the frame, leaving CSS defaults in place for missing colors.
 * @example <div style={posterStyle(movie.poster_colors)} />
 */
export function posterStyle(
  palette?: PosterPalette | null,
): PosterStyle | undefined {
  if (!palette) return undefined;
  return {
    "--poster-primary": palette.primary,
    "--poster-secondary": palette.secondary,
    "--poster-accent": palette.accent,
  };
}
