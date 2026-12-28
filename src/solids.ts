export type Point = [number, number];
export type Segment = [number, number, number, number, string];
export function segmentDistance2(
  x: number,
  z: number,
  a: number,
  b: number,
  c: number,
  d: number,
) {
  const u = c - a,
    v = d - b,
    t = Math.max(
      0,
      Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)),
    );
  return (x - a - u * t) ** 2 + (z - b - v * t) ** 2;
}
export function footprint(x: number, z: number, poly: Point[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = poly[j],
      [c, d] = poly[i];
    if (segmentDistance2(x, z, a, b, c, d) < 0.35 ** 2) return true;
    if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b))
      inside = !inside;
  }
  return inside;
}
export function closedRoad(x: number, z: number, [a, b, c, d]: number[]) {
  const u = c - a,
    v = d - b,
    len = Math.hypot(u, v);
  if (!len) return false;
  const along = ((x - a) * u + (z - b) * v) / len,
    pad = Math.min(4, len * 0.15);
  return (
    along > pad &&
    along < len - pad &&
    Math.abs((x - a) * v - (z - b) * u) < 1.8 * len
  );
}
// Same 2 m spans for rendering, movement and sight lines. Use distance to
// the whole span so that reversing the source line cannot move the opening.
export function* barrierSpans(barriers: Segment[], gates: Point[]) {
  for (const [x, z, X, Z, kind] of barriers) {
    const n = Math.ceil(Math.hypot(X - x, Z - z) / 2);
    for (let i = 0; i < n; i++) {
      const a = x + ((X - x) * i) / n,
        b = z + ((Z - z) * i) / n,
        c = x + ((X - x) * (i + 1)) / n,
        d = z + ((Z - z) * (i + 1)) / n;
      const gate = gates.some(
        ([u, v]) => segmentDistance2(u, v, a, b, c, d) < 0.6 ** 2,
      );
      yield [a, b, c, d, gate ? "gate" : kind] as Segment;
    }
  }
}
export function roadTree(
  x: number,
  z: number,
  roads: [number, number, number, number, number, ...unknown[]][],
) {
  let candidate: Point = [x, z],
    best = Infinity;
  for (const [a, b, c, d, w] of roads) {
    const u = c - a,
      v = d - b,
      L = Math.hypot(u, v);
    if (w < 4 || !L) continue;
    const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (L * L)));
    const h = x - a - t * u,
      k = z - b - t * v,
      dist = Math.hypot(h, k);
    if (dist >= best || dist > w / 2) continue;
    best = dist;
    for (const side of [
      u * k - v * h >= 0 ? 1 : -1,
      u * k - v * h >= 0 ? -1 : 1,
    ]) {
      const offset = ((w / 2 + 2.35) * side) / L;
      const p: Point = [a + t * u - v * offset, b + t * v + u * offset];
      if (
        !roads.some(
          ([A, B, C, D, W]) =>
            segmentDistance2(...p, A, B, C, D) < (W / 2 + 0.6) ** 2,
        )
      )
        return p;
    }
  }
  return best === Infinity ? candidate : undefined;
}
