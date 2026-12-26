import { avenue } from "./arenaDistrict";
import type { Road } from "./roads";
import type { Batch } from "./architecture";
type P = [number, number];
// Clip convex ribbons at terrain grid lines and cell diagonals. The resulting
// triangles follow precisely the height plane under each portion of the paint.
function clip(poly: P[], distance: (p: P) => number) {
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      u = distance(a),
      v = distance(b);
    if (u >= 0) out.push(a);
    if (u < 0 !== v < 0) {
      const t = u / (u - v);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
export function markings(
  batch: Batch,
  roads: Road[],
  west: number,
  north: number,
  height: (x: number, z: number) => number,
) {
  const degree = new Map<string, number>();
  for (const [a, b, c, d, w] of roads)
    if (w >= 4)
      for (const key of [a + "," + b, c + "," + d])
        degree.set(key, (degree.get(key) ?? 0) + 1);
  function drape(poly: P[], rise: number, color: number) {
    const xs = poly.map((p) => p[0]),
      zs = poly.map((p) => p[1]);
    const minX = Math.max(west, Math.floor(Math.min(...xs) / 25) * 25);
    const minZ = Math.max(north, Math.floor(Math.min(...zs) / 25) * 25);
    const maxX = Math.min(west + 250, Math.max(...xs)),
      maxZ = Math.min(north + 250, Math.max(...zs));
    for (let x = minX; x < maxX; x += 25)
      for (let z = minZ; z < maxZ; z += 25) {
        let cell = clip(poly, (p) => p[0] - x);
        cell = clip(cell, (p) => p[1] - z);
        cell = clip(cell, (p) => x + 25 - p[0]);
        cell = clip(cell, (p) => z + 25 - p[1]);
        for (const sign of [-1, 1]) {
          const face = clip(cell, (p) => sign * (p[0] - x - p[1] + z)).map(
            ([a, b]) => [a, height(a, b) + rise, b],
          );
          for (let i = 2; i < face.length; i++)
            batch.tri(color, face[0], face[i - 1], face[i]);
        }
      }
  }
  for (const [a, b, c, d, w, name] of roads) {
    if (w < 6) continue;
    const len = Math.hypot(c - a, d - b),
      dx = (c - a) / len,
      dz = (d - b) / len;
    const arena = avenue(a, b, name);
    const pilot =
      arena ||
      (name === "KG 2 Avenue" &&
        Math.min(b, d) >= -208.03 &&
        Math.max(b, d) <= 195.99);
    const start = (degree.get(a + "," + b) || 0) > 2,
      end = (degree.get(c + "," + d) || 0) > 2;
    // Oblique junctions need additional clearance along the approach.
    function setback(x: number, z: number) {
      let gap = Math.max(5, w * 0.5 + 2);
      for (const [u, v, h, k, width] of roads) {
        if (width < 4 || !((u === x && v === z) || (h === x && k === z)))
          continue;
        const sine =
          Math.abs(dx * (k - v) - dz * (h - u)) / Math.hypot(h - u, k - v);
        if (sine > 0.28)
          gap = Math.max(gap, Math.min(11, (width / 2 + 1.8) / sine));
      }
      return gap;
    }
    const clearance = setback(a, b);
    const lo = start ? clearance : 0,
      hi = len - (end ? setback(c, d) : 0);
    const p = (s: number, t: number): P => [
      a + dx * s - dz * t,
      b + dz * s + dx * t,
    ];
    function stripe(
      s: number,
      e: number,
      t: number,
      u: number,
      y = 0.018,
      color = 0xfaf2dc,
    ) {
      if (e > s) drape([p(s, t), p(s, u), p(e, u), p(e, t)], y, color);
    }
    for (const side of [-1, 1]) {
      const edge = (side * w) / 2;
      stripe(lo, hi, edge - 0.38 * side, edge - 0.25 * side);
      stripe(lo, hi, edge + 0.24 * side, edge + 0.6 * side, 0.025, 0x655f57);
      for (let i = lo + 0.5; i < hi - 0.85; i += 13) {
        stripe(
          i,
          i + 0.82,
          edge + 0.26 * side,
          edge + 0.57 * side,
          0.04,
          0x242b2a,
        );
        for (let j = 0; j < 7; j++)
          stripe(
            i + j * 0.12,
            i + j * 0.12 + 0.04,
            edge + 0.26 * side,
            edge + 0.57 * side,
            0.055,
            0x999388,
          );
      }
      for (let i = lo + 1.4; i < hi; i += 1.4)
        stripe(
          i,
          i + 0.026,
          edge + 0.62 * side,
          edge + 1.76 * side,
          0.012,
          0x97856e,
        );
      if (!pilot) stripe(lo, hi, edge, edge + 0.23 * side, 0.115, 0xdecfb7);
      for (let s = lo; s < hi; s += 1) {
        const curb = pilot
          ? Math.round(s - lo) % 2
            ? 0xf6f1de
            : 0x202428
          : 0x958777;
        if (pilot)
          stripe(s, Math.min(hi, s + 1), edge, edge + 0.23 * side, 0.115, curb);
        const [x, z] = p(s, edge),
          [X, Z] = p(Math.min(hi, s + 1), edge);
        if (
          (x + X) / 2 < west ||
          (x + X) / 2 >= west + 250 ||
          (z + Z) / 2 < north ||
          (z + Z) / 2 >= north + 250
        )
          continue;
        const y = height(x, z),
          Y = height(X, Z);
        batch.quad(
          curb,
          [x, y - 0.05, z],
          [x, y + 0.115, z],
          [X, Y + 0.115, Z],
          [X, Y - 0.05, Z],
        );
      }
    }
    // Leave the crossing and junction apron clear of centre dashes.
    const dashStart = start && hi - lo > 9 ? lo + 3.3 : lo;
    const dashEnd = end && hi - lo > 9 ? hi - 3.3 : hi;
    if (w >= 8 || name.includes("Avenue"))
      for (let s = dashStart; s < dashEnd; s += 6)
        stripe(
          s,
          Math.min(s + 2.6, dashEnd),
          -0.073,
          0.073,
          0.018,
          pilot && !arena ? 0xe2ad47 : 0xfaf2dc,
        );
    if (
      arena &&
      !start &&
      !end &&
      len > 32 &&
      a > 3400 &&
      a < 3460 &&
      hi - lo > 19
    ) {
      for (let t = -w / 2 + 0.55; t < w / 2 - 0.6; t += 0.85)
        stripe(len * 0.48, len * 0.48 + 3.5, t, t + 0.45, 0.035);
    }
    if (hi - lo > 9)
      for (const s of [start ? clearance : -1, end ? hi - 3 : -1])
        if (s > 0)
          for (let t = -w / 2 + 0.55; t < w / 2 - 0.6; t += 0.85)
            stripe(s, s + 2.8, t, t + 0.46, 0.024);
  }
}
