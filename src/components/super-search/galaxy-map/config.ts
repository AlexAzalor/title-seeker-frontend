/**
 * Screen thresholds are in CSS pixels. The overview reserves room for groups
 * of lower-ranked matches once a cluster fills. @example config.lod.poster
 */
export const config = {
  compactWidth: 620,
  groupFrom: 10,
  overviewFraction: 0.8,
  gap: 42,
  // Diameters in map coordinates at a score of 100.
  poster: {
    hub: 264,
    compactHub: 234,
    satellite: 154,
    compactSatellite: 146,
    scoreWeight: 0.32,
  },
  minZoom: 0.55,
  maxZoom: 12,
  zoomStep: 1.35,
  motionMs: 430,
  pulseCycleMs: 4000,
  resizeDelay: 90,
  hoverDelay: 180,
  filterDelay: 120,
  dismissDelay: 260,
  lod: { thumbnail: 18, poster: 40, maxDiameter: 540, hitRadius: 9 },
  connections: { hover: 35, strongest: 5 },
  cache: { similar: 12, images: 80 },
  resolution: 2,
  palette: [
    "#24eeff",
    "#cc89ff",
    "#ffaf56",
    "#6affbc",
    "#ff77b2",
    "#7d9dff",
    "#f9ed67",
  ],
  bridge: "#b2ceff",
} as const;
