import { along, dist, type Edge, type Graph, type Point } from "./graph";
import { lengths, widths } from "./models";
export type Car = Point & {
  e: Edge;
  s: number;
  kind: number;
  id: number;
  speed: number;
  age: number;
  stopped: number;
};
export function touches(c: Car, p: Point, pad = 0.3) {
  const dx = p.x - c.x,
    dz = p.z - c.z;
  return (
    Math.abs(dx * c.e.dx + dz * c.e.dz) < lengths[c.kind] / 2 + pad &&
    Math.abs(dz * c.e.dx - dx * c.e.dz) < widths[c.kind] / 2 + pad
  );
}
// The signal sites are mapped. Phasing, priorities and driving speeds are estimates.
export function red(e: Edge, time: number) {
  return (
    e.signal &&
    (Math.floor(time / 12) % 2 === 0) === Math.abs(e.dx) > Math.abs(e.dz)
  );
}
export function desired(
  c: Car,
  cars: Car[],
  rider: Point,
  graph: Graph,
  time: number,
) {
  const e = c.e;
  const remain = e.len - c.s;
  let speed = e.flags & 2 ? 4 : e.width >= 8 ? 9 : c.kind === 1 ? 7 : 6;
  const limit = (gap: number) => {
    speed = Math.min(speed, Math.sqrt(Math.max(0, gap) * 6));
  };
  const half = lengths[c.kind] / 2;
  if (remain < 17) {
    const next = graph.next(e, c.id);
    if (red(e, time)) limit(remain - half - 1);
    if (
      e.mini ||
      (next && (next.flags & 2 || next.dx * e.dx + next.dz * e.dz < 0.85))
    )
      speed = Math.min(speed, 3.4);
    if (
      next &&
      ((next.flags & 2 && !(e.flags & 2)) ||
        e.mini ||
        (graph.exits.get(e.end)?.length ?? 0) > 2)
    ) {
      for (const o of cars) {
        if (o === c || o.e === e) continue;
        if (dist(o, { x: e.u, z: e.v }) < 10 && (o.e.flags & 2 || o.id < c.id))
          limit(remain - half - 2);
      }
    }
  }
  for (const p of [rider, ...cars]) {
    if (p === c) continue;
    const dx = p.x - c.x,
      dz = p.z - c.z,
      ahead = e.dx * dx + e.dz * dz;
    if (ahead < 0 || ahead > 22) continue;
    const other = "kind" in p ? (p as Car) : undefined;
    const lateral = Math.abs(e.dx * dz - e.dz * dx);
    if (
      lateral <
      widths[c.kind] / 2 + (other ? widths[other.kind] / 2 + 0.2 : 0.45)
    )
      limit(ahead - half - (other ? lengths[other.kind] / 2 + 2 : 4));
  }
  return speed;
}
export function route(c: Car, graph: Graph, step: number) {
  let e = c.e,
    s = c.s + c.speed * step;
  for (let i = 0; s >= e.len && i < 6; i++) {
    const n = graph.next(e, c.id);
    if (!n) return;
    s -= e.len;
    e = n;
  }
  if (s >= e.len) return;
  const p = along(e, s);
  const next = graph.next(e, c.id);
  if (next && e.len - s < 3) {
    const target = along(next, 0),
      end = along(e, e.len);
    const f = 1 - (e.len - s) / Math.min(e.len, 3);
    p.x += (target.x - end.x) * f;
    p.z += (target.z - end.z) * f;
  }
  return { ...p, e, s };
}
