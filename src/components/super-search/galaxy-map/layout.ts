import type { GalaxyMapNode, GalaxyMapEdge } from "@/orval_api/model";
import { config } from "./config";

export type Point = { x: number; y: number };
export type Star = Point & {
  movie: GalaxyMapNode;
  diameter: number;
  region: "core" | "hub" | "satellite";
  hub: boolean;
  color: string;
  filter?: string;
};
export type Galaxy = ReturnType<typeof layoutGalaxy>;
export type Camera = Point & { zoom: number };
export type Size = { width: number; height: number };
export type DisplayStar = Star & { radius: number };
export type Connection = {
  source: string;
  target: string;
  filter?: string;
  color: string;
  bridge: boolean;
};
type Slot = [x: number, y: number];
type Cluster = { hub: Slot; neighbors: Slot[]; more: Point };

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const pair = (a: string, b: string) => (a < b ? a + "\0" + b : b + "\0" + a);

/**
 * Reserve separated hubs, alternating satellite positions and a pocket for each
 * count. Coordinates describe the panoramic and portrait compositions, never
 * specific films. The focused hub moves to the center. @example clusters(false,true)
 */
function clusters(compact: boolean, focused: boolean): Cluster[] {
  if (compact)
    return [
      {
        hub: focused ? [0, 0] : [110, 0],
        neighbors: focused
          ? [
              [-242, -41],
              [231, 102],
            ]
          : [
              [-170, -102],
              [-153, 130],
            ],
        more: { x: 294, y: -145 },
      },
      {
        hub: [-115, -394],
        neighbors: [
          [174, -382],
          [-294, -245],
        ],
        more: { x: 49, y: -218 },
      },
      {
        hub: [-104, 394],
        neighbors: [
          [178, 356],
          [-300, 256],
        ],
        more: { x: 80, y: 510 },
      },
    ];
  return [
    {
      hub: focused ? [0, 0] : [-27, -183],
      neighbors: focused
        ? [
            [-131, 249],
            [108, 249],
            [-234, -245],
            [172, -228],
            [-20, -292],
            [372, -211],
          ]
        : [
            [-195, 73],
            [100, 101],
            [-272, -266],
            [214, -81],
            [198, -303],
            [374, -199],
          ],
      more: { x: focused ? -12 : -64, y: 348 },
    },
    {
      hub: [-494, 52],
      neighbors: [
        [-469, -205],
        [-717, 202],
        [-332, 267],
        [-765, 3],
        [-670, -182],
        [-535, 307],
      ],
      more: { x: -796, y: 340 },
    },
    {
      hub: [476, 52],
      neighbors: [
        [575, -185],
        [746, 176],
        [310, 269],
        [756, -67],
      ],
      more: { x: 787, y: -218 },
    },
  ];
}

/** Assign distinct colors in a stable order, including filters of the same kind.
 * @example filterColors(["genre:action","genre:drama"])
 */
export function filterColors(keys: string[]) {
  return new Map(
    [...new Set(keys)]
      .sort()
      .map((key, i) => [
        key,
        config.palette[i] ?? `hsl(${(i * 137.508) % 360} 100% 72%)`,
      ]),
  );
}

/** Use the strongest mutual percentage. Break ties with the cluster's filter.
 * @example commonFilter(actionMovie, adventureMovie, "genre:action")
 */
function commonFilter(a: GalaxyMapNode, b: GalaxyMapNode, preferred?: string) {
  let filter: string | undefined;
  let best = -1;
  for (const key of Object.keys(a.matches)) {
    const value = Math.min(a.matches[key], b.matches[key]);
    if (value > best || (value === best && key === preferred)) {
      best = value;
      filter = key;
    }
  }
  return filter;
}

function connect(
  a: Star,
  b: Star,
  colors: Map<string, string>,
  bridge = false,
): Connection {
  const filter = commonFilter(a.movie, b.movie, a.filter);
  return {
    source: a.movie.key,
    target: b.movie.key,
    filter,
    color: colors.get(filter ?? "") ?? config.bridge,
    bridge,
  };
}

/**
 * Rank the whole result set before choosing the large posters. Compare each
 * movie to at most three hubs, using server similarity and weighted overlap
 * of the matched filters. Preserve every other result in a ranked group.
 * @example layoutGalaxy(data.nodes, "heat", focusEdges)
 */
export function layoutGalaxy(
  movies: GalaxyMapNode[],
  focus?: string,
  edges: GalaxyMapEdge[] = [],
  compact = false,
  colors = filterColors(movies.flatMap((m) => Object.keys(m.matches))),
) {
  const similarity = new Map<string, number>();
  const scores = new Map<string, number>();
  for (const e of edges) {
    scores.set(pair(e.source, e.target), e.similarity);
    if (focus && (e.source === focus || e.target === focus))
      similarity.set(e.source === focus ? e.target : e.source, e.similarity);
  }
  const isCore = (m: GalaxyMapNode) => (focus ? m.key === focus : !!m.core);
  const ordered = movies
    .slice()
    .sort(
      (a, b) =>
        Number(isCore(b)) - Number(isCore(a)) ||
        (focus
          ? (similarity.get(b.key) ?? 0) - (similarity.get(a.key) ?? 0)
          : 0) ||
        b.coverage - a.coverage ||
        b.score - a.score ||
        (b.filter_match ?? 0) - (a.filter_match ?? 0) ||
        (a.key < b.key ? -1 : 1),
    );
  const coreCount = ordered.filter(isCore).length;
  let slots = clusters(compact, !!focus);
  if (movies.length <= 3)
    slots = [
      {
        hub: [0, 0],
        neighbors: [
          [397, -81],
          [-400, 74],
        ],
        more: { x: 0, y: 0 },
      },
    ];
  else if (movies.length <= 6 && !focus)
    slots = [-1, 1].map((sign) => ({
      hub: [sign * 324, 0],
      neighbors: [
        [sign * 617, -152],
        [sign * 130, 254],
      ],
      more: { x: 0, y: 0 },
    }));
  const portrait =
    compact && (movies.length > 6 || (!!focus && movies.length > 3));
  const poster = config.poster;
  const hubSize = portrait ? poster.compactHub : poster.hub;
  const satelliteSize = portrait ? poster.compactSatellite : poster.satellite;

  /** Scale by the API's 0–100 relevance score within each role. Leave a
   * readable minimum for low scores and use extra space in small groups.
   * @example diameterFor(movie.score, hubSize)
   */
  function diameterFor(score: number, size: number) {
    const fraction = Math.max(0, Math.min(1, score / 100));
    const scale = 1 - poster.scoreWeight * (1 - fraction);
    return size * scale * (slots.length < 3 ? 1.25 : 1);
  }
  const capacity = slots.reduce((n, s) => n + s.neighbors.length + 1, 0);
  const limit = Math.min(
    capacity,
    movies.length < config.groupFrom
      ? movies.length
      : Math.ceil(movies.length * config.overviewFraction),
  );
  const stars: Star[] = [];
  const links: Connection[] = [];
  const used = new Set<string>();
  const groups = slots.slice(0, limit).map((slot, i) => {
    const movie = ordered[i];
    const preferred = config.palette[[1, 0, 2][i]];
    const keys = Object.keys(movie.matches).sort(
      (a, b) =>
        movie.matches[b] - movie.matches[a] ||
        Number(used.has(a)) - Number(used.has(b)) ||
        Number(colors.get(b) === preferred) -
          Number(colors.get(a) === preferred) ||
        a.localeCompare(b),
    );
    const filter = keys[0];
    if (filter) used.add(filter);
    const [x, y] = slot.hub;
    const hub: Star = {
      x,
      y,
      diameter: diameterFor(movie.score, hubSize),
      movie,
      filter,
      hub: true,
      region: isCore(movie) ? "core" : "hub",
      color: colors.get(filter) ?? config.bridge,
    };
    stars.push(hub);
    return { slot, hub, filter, members: [hub], hidden: [] as GalaxyMapNode[] };
  });

  /** Compare a film with a hub using its shared percentages and cached pair score.
   * @example affinity(movie,groups[0])
   */
  function affinity(movie: GalaxyMapNode, group: (typeof groups)[number]) {
    const leader = group.hub.movie;
    const shared = Object.keys(movie.matches).reduce(
      (sum, k) => sum + Math.min(movie.matches[k], leader.matches[k] ?? 0),
      0,
    );
    const overlap = shared / Math.max(1, leader.coverage, movie.coverage);
    const similarity = scores.get(pair(movie.key, leader.key)) ?? 0;
    return overlap + similarity + (movie.matches[group.filter] ?? 0) * 0.2;
  }
  for (const movie of ordered.slice(groups.length)) {
    const hidden = stars.length >= limit;
    let best = -Infinity,
      group = groups[0];
    for (const candidate of groups) {
      if (!hidden && candidate.members.length > candidate.slot.neighbors.length)
        continue;
      if (
        !hidden &&
        groups.length > 1 &&
        stars.length < groups.length * 2 &&
        candidate.members.length > 1
      )
        continue;
      const value =
        affinity(movie, candidate) -
        (hidden
          ? candidate.hidden.length * 0.25
          : candidate.members.length * 8);
      if (value > best) {
        best = value;
        group = candidate;
      }
    }
    if (hidden) {
      group.hidden.push(movie);
      continue;
    }
    const { hub, members, slot } = group;
    const [x, y] = slot.neighbors[members.length - 1];
    const filter =
      commonFilter(hub.movie, movie, group.filter) ??
      commonFilter(movie, movie);
    const star: Star = {
      x,
      y,
      diameter: diameterFor(movie.score, satelliteSize),
      movie,
      filter,
      hub: false,
      region: isCore(movie) ? "core" : "satellite",
      color: colors.get(filter ?? "") ?? config.bridge,
    };
    stars.push(star);
    members.push(star);
    links.push(connect(hub, star, colors));
  }

  // The two lower satellites carry the line across the panoramic view.
  // In portrait mode, use the closest central neighbor instead.
  if (groups.length) {
    const middle = groups[0].members;
    for (const [i, { hub }] of groups.slice(1).entries()) {
      const near =
        !compact && !focus && groups.length === 3 && middle[i + 1]
          ? middle[i + 1]
          : middle.reduce((a, b) =>
              distance(a, hub) < distance(b, hub) ? a : b,
            );
      links.push(connect(hub, near, colors, true));
    }
    if (!compact && !focus && middle.length >= 3 && groups.length === 3)
      links.push(connect(middle[1], middle[2], colors, true));
  }
  const bubbles = groups
    .filter((g) => g.hidden.length)
    .map(({ slot, hub, hidden, members }) => {
      const near = members.reduce((a, b) =>
        distance(a, slot.more) < distance(b, slot.more) ? a : b,
      );
      return {
        ...slot.more,
        movies: hidden,
        color: hub.color,
        source: near.movie.key,
        diameter: compact ? 92 : 68,
      };
    });
  // Bound each disk against every reserved neighbor, including count circles.
  const disks = [...stars, ...bubbles];
  for (const s of stars)
    for (const other of disks) {
      if (other !== s)
        s.diameter = Math.min(
          s.diameter,
          2 * (distance(s, other) - config.gap) - other.diameter,
        );
    }
  const width = portrait ? 800 : movies.length <= 3 ? 1200 : 1740,
    height = portrait ? 1160 : 790;
  return {
    stars,
    links,
    bubbles,
    coreCount,
    similarity,
    colors,
    width,
    height,
  };
}

/**
 * Fit the panel while keeping circles round. Reserve space for the floating
 * controls on narrow screens. @example projectGalaxy(galaxy,size,camera)
 */
export function projectGalaxy(
  galaxy: Galaxy,
  { width, height }: Size,
  camera: Camera,
) {
  const available = Math.max(
    0,
    height - (width < config.compactWidth ? 52 : 0),
  );
  const rotate = galaxy.width > galaxy.height && width < available;
  const sx = width / (rotate ? galaxy.height : galaxy.width);
  const sy = available / (rotate ? galaxy.width : galaxy.height);
  const scale = Math.min(sx, sy) * camera.zoom;
  const position = ({ x, y }: Point) => ({
    x:
      width / 2 +
      camera.x +
      (rotate ? y : x) * Math.min(sx * camera.zoom, scale * 1.32),
    y:
      available / 2 +
      camera.y +
      (rotate ? x : y) * Math.min(sy * camera.zoom, scale * 1.32),
  });
  const visible = new Map<string, DisplayStar>();
  const projected = new Map<string, DisplayStar>();
  for (const star of galaxy.stars) {
    const { x, y } = position(star);
    const radius = Math.min(
      config.lod.maxDiameter / 2,
      (star.diameter * scale) / 2,
    );
    const display = { ...star, x, y, radius };
    projected.set(star.movie.key, display);
    if (
      x + radius >= 0 &&
      y + radius >= 0 &&
      x - radius <= width &&
      y - radius <= height
    )
      visible.set(star.movie.key, display);
  }
  const bubbles = galaxy.bubbles.map((b) => ({
    ...b,
    ...position(b),
    diameter: Math.min(56, Math.max(30, b.diameter * scale)),
  }));
  return { visible, projected, bubbles, scale };
}

/**
 * Always retain the connected overview. Add the strongest visible neighbors
 * of the hovered film without changing the layout. @example linksFor(map,edges,"heat")
 */
export function linksFor(
  galaxy: Galaxy,
  edges: GalaxyMapEdge[],
  anchor?: string,
) {
  if (!anchor) return galaxy.links;
  const stars = new Map(galaxy.stars.map((s) => [s.movie.key, s]));
  const source = stars.get(anchor);
  if (!source) return galaxy.links;
  const links = galaxy.links.slice();
  const existing = new Set(links.map((e) => pair(e.source, e.target)));
  for (const edge of edges) {
    if (
      edge.similarity < config.connections.hover ||
      (edge.source !== anchor && edge.target !== anchor)
    )
      continue;
    const target = stars.get(
      edge.source === anchor ? edge.target : edge.source,
    );
    if (!target || existing.has(pair(anchor, target.movie.key))) continue;
    links.push(connect(source, target, galaxy.colors, true));
    if (links.length >= galaxy.links.length + config.connections.strongest)
      break;
  }
  return links;
}
