import { useEffect, useState } from "react";
import { getFocusDetails, type FocusDetails } from "./focus-details";

/**
 * Cache previews for the current filmstrip. Keep responses keyed to the
 * requested movie so a late result cannot replace a newer selection.
 * @example const { details, retry } = useFocusDetails(movie.key)
 */
export function useFocusDetails(key: string) {
  const [previews, setPreviews] = useState(
    () => new Map<string, FocusDetails | null>(),
  );
  const details = previews.get(key);
  useEffect(() => {
    if (details !== undefined) return;
    // Skip titles passed over during rapid keyboard navigation.
    const timer = window.setTimeout(async () => {
      const result = await getFocusDetails(key).catch(() => null);
      setPreviews((current) => new Map(current).set(key, result));
    }, 120);
    return () => window.clearTimeout(timer);
  }, [key, details]);

  function retry() {
    const next = new Map(previews);
    next.delete(key);
    setPreviews(next);
  }
  return { details, retry };
}
