"use client";

import { useId } from "react";

type FacetMaterial = "polished" | "ice" | "deep" | "violet" | "shadow";

type Facet = {
  points: string;
  material: FacetMaterial;
  opacity?: number;
};

type Corner = {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  facets: Facet[];
  edges: string[];
  highlight: string;
};

const corners: Corner[] = [
  {
    position: "top-left",
    facets: [
      { points: "0,27 27,0 19,24", material: "polished" },
      { points: "27,0 96,0 49,15", material: "ice" },
      { points: "27,0 49,15 19,24", material: "deep" },
      {
        points: "19,24 49,15 31,48",
        material: "polished",
        opacity: 0.65,
      },
      { points: "19,24 31,48 0,91", material: "deep" },
      { points: "0,27 19,24 0,91", material: "ice" },
      { points: "49,15 96,0 62,28 31,48", material: "shadow" },
    ],
    edges: [
      "M 0 27 L 27 0",
      "M 27 0 L 19 24 L 0 91",
      "M 19 24 L 49 15 L 96 0",
      "M 49 15 L 31 48 L 0 91",
    ],
    highlight: "M 0 27 L 27 0 L 65 0",
  },
  {
    position: "top-right",
    facets: [
      { points: "0,20 23,0 15,18", material: "polished" },
      { points: "23,0 98,0 44,21", material: "violet" },
      { points: "23,0 44,21 15,18", material: "ice" },
      { points: "15,18 44,21 21,47", material: "deep" },
      { points: "0,20 15,18 0,86", material: "violet" },
      { points: "15,18 21,47 0,86", material: "shadow" },
    ],
    edges: [
      "M 0 20 L 23 0",
      "M 23 0 L 15 18 L 0 86",
      "M 15 18 L 44 21 L 98 0",
      "M 44 21 L 21 47 L 0 86",
    ],
    highlight: "M 0 20 L 23 0 L 58 0",
  },
  {
    position: "bottom-left",
    facets: [
      { points: "0,32 25,0 16,29", material: "polished" },
      { points: "25,0 100,0 59,12", material: "ice" },
      { points: "25,0 59,12 16,29", material: "deep" },
      {
        points: "16,29 59,12 37,44",
        material: "polished",
        opacity: 0.45,
      },
      { points: "59,12 100,0 76,24 37,44", material: "violet" },
      { points: "16,29 37,44 0,96", material: "shadow" },
      { points: "0,32 16,29 0,96", material: "ice" },
    ],
    edges: [
      "M 0 32 L 25 0",
      "M 25 0 L 16 29 L 0 96",
      "M 16 29 L 59 12 L 100 0",
      "M 59 12 L 37 44 L 0 96",
      "M 59 12 L 76 24",
    ],
    highlight: "M 0 32 L 25 0 L 71 0",
  },
  {
    position: "bottom-right",
    facets: [
      { points: "0,22 32,0 23,32", material: "polished" },
      { points: "32,0 90,0 54,19", material: "violet" },
      { points: "32,0 54,19 23,32", material: "deep" },
      {
        points: "23,32 54,19 34,63",
        material: "ice",
        opacity: 0.6,
      },
      { points: "0,22 23,32 0,100", material: "deep" },
      { points: "23,32 34,63 0,100", material: "violet" },
    ],
    edges: [
      "M 0 22 L 32 0",
      "M 32 0 L 23 32 L 0 100",
      "M 23 32 L 54 19 L 90 0",
      "M 54 19 L 34 63 L 0 100",
    ],
    highlight: "M 0 22 L 32 0 L 62 0",
  },
];

/**
 * Renders an asymmetric crystal corner with layered refraction and polished edges.
 */
function CrystalCorner({ corner }: { corner: Corner }) {
  const id = `facet-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <svg
      data-corner={corner.position}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`${id}-polished`}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop
            offset="0%"
            stopColor="var(--ts-facet-light)"
            stopOpacity={0.95}
          />
          <stop
            offset="24%"
            stopColor="var(--ts-facet-ice)"
            stopOpacity={0.75}
          />
          <stop
            offset="55%"
            stopColor="var(--ts-facet-blue)"
            stopOpacity={0.18}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-light)"
            stopOpacity={0.4}
          />
        </linearGradient>

        <linearGradient id={`${id}-ice`} x1="10%" y1="0%" x2="85%" y2="100%">
          <stop
            offset="0%"
            stopColor="var(--ts-facet-ice)"
            stopOpacity={0.65}
          />
          <stop
            offset="35%"
            stopColor="var(--ts-facet-blue)"
            stopOpacity={0.32}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-ice)"
            stopOpacity={0.02}
          />
        </linearGradient>

        <linearGradient id={`${id}-deep`} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop
            offset="0%"
            stopColor="var(--ts-facet-blue)"
            stopOpacity={0.48}
          />
          <stop
            offset="50%"
            stopColor="var(--ts-facet-shadow)"
            stopOpacity={0.12}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-ice)"
            stopOpacity={0.35}
          />
        </linearGradient>

        <linearGradient id={`${id}-violet`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop
            offset="0%"
            stopColor="var(--ts-facet-violet)"
            stopOpacity={0.75}
          />
          <stop
            offset="40%"
            stopColor="var(--ts-facet-blue)"
            stopOpacity={0.24}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-violet)"
            stopOpacity={0}
          />
        </linearGradient>

        <linearGradient id={`${id}-shadow`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop
            offset="0%"
            stopColor="var(--ts-facet-shadow)"
            stopOpacity={0.8}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-blue)"
            stopOpacity={0.02}
          />
        </linearGradient>

        <linearGradient id={`${id}-edge`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop
            offset="0%"
            stopColor="var(--ts-facet-edge)"
            stopOpacity={0.85}
          />
          <stop
            offset="40%"
            stopColor="var(--ts-facet-ice)"
            stopOpacity={0.35}
          />
          <stop
            offset="100%"
            stopColor="var(--ts-facet-violet)"
            stopOpacity={0}
          />
        </linearGradient>

        <linearGradient id={`${id}-highlight`}>
          <stop offset="0%" stopColor="var(--ts-facet-ice)" stopOpacity={0.2} />
          <stop offset="30%" stopColor="var(--ts-facet-light)" />
          <stop
            offset="48%"
            stopColor="var(--ts-facet-edge)"
            stopOpacity={0.85}
          />
          <stop offset="100%" stopColor="var(--ts-facet-ice)" stopOpacity={0} />
        </linearGradient>

        <radialGradient id={`${id}-fade`} cx="0%" cy="0%" r="100%">
          <stop offset="0%" stopColor="white" />
          <stop offset="40%" stopColor="white" />
          <stop offset="75%" stopColor="white" stopOpacity={0.5} />
          <stop offset="100%" stopColor="white" stopOpacity={0} />
        </radialGradient>

        <mask id={`${id}-mask`}>
          <rect width="100" height="100" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>

      <g mask={`url(#${id}-mask)`}>
        {corner.facets.map((facet, index) => (
          <polygon
            key={index}
            points={facet.points}
            fill={`url(#${id}-${facet.material})`}
            opacity={facet.opacity ?? 1}
          />
        ))}

        {corner.edges.map((edge, index) => (
          <path
            key={index}
            d={edge}
            fill="none"
            stroke={`url(#${id}-edge)`}
            strokeWidth={0.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}

        <path
          d={corner.highlight}
          fill="none"
          stroke={`url(#${id}-highlight)`}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}

/**
 * Adds four asymmetric crystal facets to a surface.
 *
 * @example
 * ```tsx
 * <div className="relative">
 *   <CrystalFacets />
 *   {children}
 * </div>
 * ```
 */
export function CrystalFacets() {
  return (
    <div className="ts-crystal-facets" aria-hidden="true">
      {corners.map((corner) => (
        <CrystalCorner key={corner.position} corner={corner} />
      ))}
    </div>
  );
}
