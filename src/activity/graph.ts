import { Index } from "../city";
export type Point = { x: number; z: number };
export type Edge = Point & {
  u: number;
  v: number;
  dx: number;
  dz: number;
  len: number;
  width: number;
  flags: number;
  way: number;
  end: string;
  signal: boolean;
  mini: boolean;
};
type Input = { edges: number[][]; nodes: [number, number, string, number][] };
export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export class Graph {
  spatial = new Index<Edge>();
  exits = new Map<string, Edge[]>();
  markers = new Index<Point & { kind: string }>();
  constructor(data: Input) {
    for (const [x, z, kind] of data.nodes)
      this.markers.add({ x, z, kind }, x, z);
    this.append(data.edges);
  }
  append(edges: Input["edges"]) {
    for (const [a, b, c, d, width, flags, way] of edges) {
      const add = (x: number, z: number, u: number, v: number) => {
        const len = Math.hypot(u - x, v - z);
        if (!len) return;
        const sites = this.markers
          .near(u, v, 2)
          .filter((p) => Math.hypot(p.x - u, p.z - v) < 2);
        const edge = {
          signal: sites.some((p) => p.kind === "traffic_signals"),
          mini: sites.some((p) => p.kind === "mini_roundabout"),
          x,
          z,
          u,
          v,
          width,
          flags,
          way,
          len,
          dx: (u - x) / len,
          dz: (v - z) / len,
          end: u + "," + v,
        };
        const key = x + "," + z;
        const out = this.exits.get(key) ?? [];
        out.push(edge);
        this.exits.set(key, out);
        this.spatial.add(
          edge,
          Math.min(x, u),
          Math.min(z, v),
          Math.max(x, u),
          Math.max(z, v),
        );
      };
      add(a, b, c, d);
      if (!(flags & 1)) add(c, d, a, b);
    }
  }
  next(e: Edge, seed: number) {
    const choices = (this.exits.get(e.end) ?? []).filter(
      (n) => n.dx * e.dx + n.dz * e.dz > -0.8,
    );
    if (!choices.length) return;
    const same = choices.find((n) => n.way === e.way);
    const pick = (seed ^ Math.imul(Math.round(e.u + e.v), 2654435761)) >>> 0;
    return same && pick % 4 !== 0 ? same : choices[pick % choices.length];
  }
}
export function along(
  e: Edge,
  s: number,
  side = e.flags & 1 ? 0 : e.width * 0.24,
) {
  return { x: e.x + e.dx * s - e.dz * side, z: e.z + e.dz * s + e.dx * side };
}
export async function loadGraph() {
  const r = await fetch("/activity.bin");
  if (!r.ok || !r.body) throw Error("Road graph unavailable");
  const data: Input = await new Response(
    r.body.pipeThrough(new DecompressionStream("gzip")),
  ).json();
  const graph = new Graph({ nodes: data.nodes, edges: [] });
  let start = performance.now();
  for (let i = 0; i < data.edges.length; i += 256) {
    graph.append(data.edges.slice(i, i + 256));
    if (performance.now() - start >= 5) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      start = performance.now();
    }
  }
  return graph;
}
