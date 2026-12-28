import { useEffect, useMemo, useState } from "react";
import { extractValues } from "@/lib/utils";
import {
  GalaxyMapFilterKind,
  type GalaxyMapIn,
  type GalaxyMapEdge,
  type GalaxyMapOut,
} from "@/orval_api/model";
import { supportsRange, type Selection } from "../console/query";
import { config } from "./config";

/**
 * Send only supported filters. Range handles constrain eligibility and
 * never substitute for actual percentages. @example galaxyQuery(active)
 */
export function galaxyQuery(active: Selection[]) {
  const filters: NonNullable<GalaxyMapIn["filters"]> = [];
  const request: GalaxyMapIn = { filters };
  for (const { category, key, param, value, excluded } of active) {
    if (param === "rating" || param === "duration") {
      const [low, high] = value.split(",").map(Number);
      request[param] = [low, high];
    } else if (category && Object.hasOwn(GalaxyMapFilterKind, category)) {
      const [minimum, maximum] =
        supportsRange(category) && !excluded ? extractValues(value) : [];
      filters.push({
        kind: category as GalaxyMapFilterKind,
        key,
        excluded,
        minimum,
        maximum,
      });
    }
  }
  return request;
}

async function load<T>(request: GalaxyMapIn, signal: AbortSignal): Promise<T> {
  const response = await fetch("/api/galaxy-map", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    signal,
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

/**
 * Empty filters never fetch data. Discard superseded results even if a
 * request completes during cleanup. @example useGalaxyData(active)
 */
export function useGalaxyData(active: Selection[]) {
  const query = useMemo(() => galaxyQuery(active), [active]);
  const [result, setResult] = useState<{
    query: GalaxyMapIn;
    data?: GalaxyMapOut;
  }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!active.length) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      load<GalaxyMapOut>(query, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setResult({ query, data });
        })
        .catch(() => {
          if (!controller.signal.aborted) setResult({ query });
        });
    }, config.filterDelay);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, active, attempt]);
  const current = result?.query === query ? result : undefined;
  return {
    query,
    data: current?.data,
    error: !!current && !current.data,
    retry: () => {
      setResult(undefined);
      setAttempt((i) => i + 1);
    },
  };
}

/**
 * Resolve a single anchor on demand. Scope cached vectors to one filter set
 * and reuse a completed hover request on Explore Similar. @example useSimilar(query, key, true)
 */
export function useSimilar(
  query: GalaxyMapIn,
  key: string | undefined,
  immediate: boolean,
) {
  const [cache] = useState(() => new Map<string, GalaxyMapEdge[]>());
  const [result, setResult] = useState<{
    key: string;
    edges?: GalaxyMapEdge[];
  }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!key || cache.has(key)) return;
    const controller = new AbortController();
    const timer = setTimeout(
      () => {
        const request = { ...query, focus_key: key };
        load<GalaxyMapEdge[]>(request, controller.signal)
          .then((edges) => {
            if (controller.signal.aborted) return;
            if (cache.size >= config.cache.similar)
              cache.delete(cache.keys().next().value!);
            cache.set(key, edges);
            setResult({ key, edges });
          })
          .catch(() => {
            if (!controller.signal.aborted) setResult({ key });
          });
      },
      immediate ? 0 : config.hoverDelay,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cache, key, immediate, attempt, query]);
  return {
    edges: key ? cache.get(key) : undefined,
    error: !!key && result?.key === key && !result.edges,
    retry: () => {
      setResult(undefined);
      setAttempt((i) => i + 1);
    },
  };
}
