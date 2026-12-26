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
    for (const [a, b, c, d, width, flags, way] of data.edges) {
      const add = (x: number, z: number, u: number, v: number) => {
        const len = Math.hypot(u - x, v - z);
        if (!len) return;
        const edge = {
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
    return choices[seed % choices.length] as Edge | undefined;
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
  return new Graph(
    await new Response(
      r.body.pipeThrough(new DecompressionStream("gzip")),
    ).json(),
  );
}
