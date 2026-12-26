import { venue } from "./venues";
import * as T from "three";
type Point = [number, number];
export type Building = [
  Point[],
  number,
  number,
  string,
  Record<string, string>?,
];
const material = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
const palette = new Map<number, T.Color>();
export class Batch {
  ids: number[] = [];
  roof = 0;
  brick = 0;
  vertices: number[] = [];
  colors: number[] = [];
  tri(color: number, ...points: number[][]) {
    let c = palette.get(color);
    if (!c) {
      c = new T.Color(color);
      if (palette.size < 256) palette.set(color, c);
    }
    for (const p of points) {
      this.vertices.push(p[0], p[1], p[2]);
      this.ids.push(
        color === this.roof
          ? 2
          : color === 0x315961 || color === 0x384b52
            ? 3
            : color === this.brick || color === 0xbb8c6d
              ? 1
              : 0,
      );
      this.colors.push(c.r, c.g, c.b);
    }
  }
  quad(c: number, a: number[], b: number[], d: number[], e: number[]) {
    this.tri(c, a, b, d, a, d, e);
  }
  mesh() {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.vertices, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(this.colors, 3));
    g.setAttribute("finishId", new T.Float32BufferAttribute(this.ids, 1));
    g.computeVertexNormals();
    return new T.Mesh(g, material);
  }
}

function use(kind: string, seed: number) {
  if (["commercial", "office", "retail", "hotel"].includes(kind))
    return "commercial";
  if (["industrial", "warehouse", "garage", "service"].includes(kind))
    return "industrial";
  if (kind === "mixed_use" || (kind === "yes" && seed % 9 === 0))
    return "mixed";
  return "residential";
}
// Corridor selection follows the actual polyline, including its bend.
export function block(
  buildings: Building[],
  detail: boolean,
  height: (x: number, z: number) => number,
  avenue: import("./roads").Road[],
) {
  const batch = new Batch();
  const nearAvenue = (x: number, z: number) =>
    avenue.some(([a, b, c, d, , name]) => {
      if (name !== "KG 2 Avenue") return false;
      const u = c - a,
        v = d - b,
        f = T.MathUtils.clamp(
          ((x - a) * u + (z - b) * v) / (u * u + v * v),
          0,
          1,
        );
      return Math.hypot(x - a - u * f, z - b - v * f) < 64;
    });
  for (const [pts, h, seed, kind, tags] of buildings) {
    if (tags?.osm === "715821982" || tags?.osm === "1231375013") {
      venue(batch, pts, height, detail, tags.osm === "1231375013");
      continue;
    }
    const type = use(kind, seed),
      industrial = type === "industrial",
      house = type === "residential";
    const levels =
      Number(tags?.["building:levels"]) ||
      (industrial ? 1 : Math.max(1, Math.round(h / 3.3)));
    const [cx, cz] = pts[0];
    const local = nearAvenue(cx, cz);
    const district = tags?.district;
    const style =
      district === "civic" && levels >= 3
        ? "portico"
        : district === "garden" && levels >= 2
          ? "terraces"
          : district === "arena" && levels > 2
            ? "screens"
            : tags?.name?.startsWith("Embassy")
              ? "portico"
              : kind === "apartments"
                ? "terraces"
                : industrial
                  ? "shed"
                  : local
                    ? ["terraces", "screens", "portico", "villa"][seed % 4]
                    : "standard";
    const shaped = tags?.["roof:shape"];
    const ys = pts.map(([x, z]) => height(x, z)),
      base = Math.min(...ys) - 0.6,
      ground = Math.max(...ys),
      top = ground + h;

    const wall =
      district === "civic"
        ? [0xe3d4b2, 0xd5bf9a, 0xb17e5e][seed % 3]
        : district === "garden"
          ? [0xece6ce, 0xd6c9a6, 0xc9bca5][seed % 3]
          : district === "arena"
            ? [0x91a8ae, 0xb97851, 0xd7c1a2][seed % 3]
            : style === "portico"
              ? 0xe7dfcc
              : style === "terraces"
                ? 0xf9ecd8
                : style === "screens"
                  ? 0xb56d4a
                  : seed % 3 === 1
                    ? 0xb55c3e
                    : industrial
                      ? 0xb0b5b2
                      : house
                        ? [0xf4d7ac, 0xd99668, 0xd8b69b, 0xffedcf, 0xb76e50][
                            seed % 5
                          ]
                        : 0xe1ded2;
    const roof =
      district === "garden"
        ? [0x654843, 0x4b5a61, 0x97432d][seed % 3]
        : district === "civic"
          ? 0x576673
          : [0xb04b33, 0x66747c, 0x84352b, 0xa44933][seed % 4];
    batch.roof = roof;
    batch.brick = style === "screens" || wall === 0xb55c3e ? wall : 0;
    if (tags?.osm === "454634582") dome(batch, top, detail);
    const ring = pts.map((p) => new T.Vector2(...p));
    const sign = T.ShapeUtils.isClockWise(ring) ? -1 : 1;
    const corners = pts.map(([x, z]) => [x, top, z]);
    const convex = ring.every(
      (p, i) =>
        ring[(i + 1) % ring.length]
          .clone()
          .sub(p)
          .cross(ring[(i + 2) % ring.length].clone().sub(p)) *
          sign >
        0,
    );
    if (
      pts.length === 4 &&
      convex &&
      shaped !== "flat" &&
      (shaped === "gabled" ||
        ((house || industrial) && seed % 4 !== 0 && style !== "terraces"))
    ) {
      if (ring[0].distanceTo(ring[1]) > ring[1].distanceTo(ring[2]))
        corners.push(corners.shift()!);
      const [a, b, c, d] = corners;
      const mid = (a: number[], b: number[]) => a.map((v, i) => (v + b[i]) / 2);
      const left = mid(a, b),
        right = mid(c, d),
        hip = shaped === "gabled" ? 0 : seed % 2 === 0 ? 0.24 : 0;
      const ridge = (p: number[], q: number[]) =>
        p.map((v, i) => (i === 1 ? top + 1.55 : v + (q[i] - v) * hip));
      const u = ridge(left, right),
        v = ridge(right, left);
      batch.tri(hip ? roof : wall, a, b, u, c, d, v);
      batch.quad(roof, b, c, v, u);
      batch.quad(roof, d, a, u, v);
    } else
      for (const face of T.ShapeUtils.triangulateShape(ring, []))
        batch.tri(roof, ...face.map((i) => corners[i]));
    let entrance = false;
    pts.forEach(([x, z], i) => {
      const [X, Z] = pts[(i + 1) % pts.length],
        len = Math.hypot(X - x, Z - z);
      if (!len) return;
      function point(s: number, y: number, o = 0) {
        return [
          x + ((X - x) * s + (Z - z) * o * sign) / len,
          y,
          z + ((Z - z) * s - (X - x) * o * sign) / len,
        ];
      }
      function panel(
        a: number,
        b: number,
        y: number,
        Y: number,
        c: number,
        o = 0,
      ) {
        batch.quad(
          c,
          point(a, y, o),
          point(a, Y, o),
          point(b, Y, o),
          point(b, y, o),
        );
      }
      if (tags?.osm === "454634582" || tags?.osm === "472371264") {
        const heights = tags.osm === "472371264";
        panel(0, len, base, top, heights ? 0x315961 : 0x384b52);
        for (let floor = 0; floor <= 5; floor++) {
          const y = ground + (floor * h) / 5;
          panel(0, len, y - 0.45, y, heights ? 0xead7b9 : 0xdcdad0, 0.14);
        }
        if (detail)
          for (let s = 0; s < len; s += heights ? 3 : 1.8) {
            panel(
              s,
              Math.min(s + (heights ? 0.48 : 0.11), len),
              ground,
              top,
              heights ? 0xb87047 : 0xccc8b8,
              0.21,
            );
          }
        return;
      }
      panel(0, len, base, top, wall);
      if (!detail) return;
      panel(0, len, top - 0.28, top, roof, 0.035);
      panel(0, len, base, ground + 0.28, 0x947862, 0.035);
      // Deep shop bays along the west edge of the venue corridor.
      if (
        len > 5 &&
        x > 3170 &&
        x < 3550 &&
        z < -90 &&
        z > -420 &&
        avenue.some(([a, b, c, d, , name]) => {
          if (name !== "KG 17 Avenue") return false;
          const u = c - a,
            v = d - b,
            t = Math.max(
              0,
              Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1)),
            );
          const dx = a + t * u - x,
            dz = b + t * v - z;
          return (
            Math.hypot(dx, dz) < 42 && ((Z - z) * dx - (X - x) * dz) * sign > 0
          );
        })
      ) {
        const trim = [0x304147, 0x805040, 0x20464b][seed % 3];
        const n = Math.ceil(len / 3.6),
          step = len / n;
        const y = Math.min(top - 0.32, ground + 3);
        for (let j = 0; j < n; j++) {
          const u = j * step;
          panel(
            u + 0.16,
            u + step - 0.16,
            ground + 0.12,
            y - 0.36,
            0x315961,
            0.09,
          );
          for (let k = 1; k < 4; k++)
            panel(
              u + (k * step) / 4,
              u + (k * step) / 4 + 0.055,
              ground + 0.12,
              y - 0.36,
              trim,
              0.12,
            );
          panel(u + 0.05, u + 0.2, ground, y, 0xd5cbbc, 0.24);
          batch.quad(
            trim,
            point(u, y, 0.16),
            point(u + step, y, 0.16),
            point(u + step, y - 0.25, 1.2),
            point(u, y - 0.25, 1.2),
          );
          panel(u, u + step, y - 0.53, y - 0.25, trim, 1.2);
        }
        if (levels === 1) return;
      }
      const front = !entrance && len > 5;
      if (front) entrance = true;
      if (local && len > 5) {
        const canopy = (y: number, depth: number, color: number) => {
          batch.quad(
            color,
            point(0, y),
            point(len, y),
            point(len, y, depth),
            point(0, y, depth),
          );
          panel(0, len, y - 0.18, y + 0.03, color, depth);
        };
        if (style === "terraces" || style === "portico") {
          canopy(top, 1.18, 0xf7ebda);
          for (let l = 1; l < levels; l++) {
            const y = ground + (l * h) / levels;
            canopy(y, 0.97, 0xf2e5cf);
            panel(0, len, y + 0.05, y + 0.81, 0x315961, 0.94);
            panel(0, len, y + 0.82, y + 0.89, 0x353735, 0.94);
          }
          for (let j = 0; j <= Math.floor(len / 4); j++) {
            const a = (j * (len - 0.28)) / Math.floor(len / 4);
            panel(a, a + 0.28, base, top, 0xe7d7bc, 1.02);
            for (const u of [a, a + 0.28])
              batch.quad(
                0xbba88e,
                point(u, base, 0.72),
                point(u, top, 0.72),
                point(u, top, 1.02),
                point(u, base, 1.02),
              );
          }
        } else if (style === "screens") {
          for (let a = 0.15; a < len - 0.16; a += 0.48)
            panel(a, a + 0.12, ground + 0.35, top - 0.15, 0xc47749, 0.41);
        } else if (style === "villa") canopy(ground + 2.78, 0.98, 0x935039);
      }
      // Keep estimated trim inside the surveyed facade span.
      const trim = [0xe8d4ae, 0x80513b, 0x4b625a, 0xd9c1a4][seed % 4];
      if (len > 4 && front) {
        panel(0.04, len - 0.04, base, ground + 0.38, 0x66554a, 0.032);
        panel(0.04, len - 0.04, top - 0.32, top - 0.12, trim, 0.042);
        if (levels > 1 && seed % 2)
          for (const at of [0.23, len - 0.23])
            panel(at - 0.14, at + 0.14, ground + 0.32, top - 0.3, trim, 0.055);
      }
      const bays = Math.floor(len / [3.05, 3.42, 3.68, 3.15][seed % 4]);
      for (let level = 0; level < levels; level++) {
        const floor = ground + (level * h) / levels,
          shop = type === "commercial" || (type === "mixed" && !level);
        for (let j = 0; j < bays; j++) {
          const center = ((j + 0.5) * len) / bays,
            door = front && !level && j === Math.floor(bays / 2);
          const r =
            industrial || shop || style === "terraces" || style === "portico"
              ? 1.31
              : door
                ? 0.66
                : 0.78;
          const y = door ? base : floor + (shop ? 0.38 : 0.92),
            Y = floor + 2.45;
          panel(
            center - r - 0.1,
            center + r + 0.1,
            y - 0.1,
            Y + 0.1,
            0xede0c5,
            0.055,
          );
          panel(
            center - r,
            center + r,
            y,
            Y,
            door ? 0x523832 : shop ? 0x315961 : 0x384b52,
            0.085,
          );
          if (front && !door && seed % 3 !== 0)
            panel(center - 0.035, center + 0.035, y, Y, trim, 0.105);
          if (door) {
            panel(
              center + 0.33,
              center + 0.39,
              ground + 0.86,
              ground + 1.24,
              0xddb57b,
              0.11,
            );
          }
          if (
            !level &&
            shop &&
            (district || front) &&
            len > 5 &&
            (seed + j) % 3 !== 0
          ) {
            // Estimated storefront shades with a contrasting fascia.
            const tint = [0x136d68, 0xae4936, 0xcd8a29, 0x2d5980][seed % 4];
            const a = Math.max(0.1, center - r),
              b = Math.min(len - 0.1, center + r);
            batch.quad(
              tint,
              point(a, Y + 0.39, 0.1),
              point(b, Y + 0.39, 0.1),
              point(b, Y + 0.15, 0.88),
              point(a, Y + 0.15, 0.88),
            );
            panel(a, b, Y - 0.04, Y + 0.15, tint, 0.88);
            panel(a, b, Y + 0.08, Y + 0.12, 0xf5d4a6, 0.89);
          }
          if (!door) {
            panel(
              center - r - 0.14,
              center + r + 0.14,
              Y,
              Y + 0.12,
              0x725448,
              0.26,
            );
            batch.quad(
              0xe8d0ae,
              point(center - r - 0.14, Y),
              point(center + r + 0.14, Y),
              point(center + r + 0.14, Y, 0.28),
              point(center - r - 0.14, Y, 0.28),
            );
          }
          if (!door)
            panel(center - 0.035, center + 0.035, y, Y, 0xc6bca6, 0.11);
        }
        if (level === 1 && front && !industrial && seed % 2 && !local) {
          batch.quad(
            0xc0b59c,
            point(0.3, floor),
            point(len - 0.3, floor),
            point(len - 0.3, floor, 0.95),
            point(0.3, floor, 0.95),
          );
          panel(0.3, len - 0.3, floor, floor + 0.68, wall, 0.95);
          panel(0.3, len - 0.3, floor + 0.8, floor + 0.87, 0x393638, 0.95);
        }
      }
      if (
        !industrial &&
        len > 5 &&
        style !== "portico" &&
        style !== "terraces"
      ) {
        const eave = top - 0.2;
        batch.quad(
          0x695348,
          point(0, eave),
          point(len, eave),
          point(len, eave, 0.58),
          point(0, eave, 0.58),
        );
        panel(0, len, eave - 0.12, eave + 0.08, 0x533f36, 0.58);
        if (seed % 3 === 1 && len > 8) {
          for (let s = 0.25; s < 1.7; s += 0.27)
            panel(s, s + 0.14, ground + 0.3, top - 0.36, 0x884532, 0.24);
        }
        for (let s = 0.1; s < len; s += 4.8)
          panel(s, Math.min(len, s + 0.19), base, top - 0.28, 0xe6c8a2, 0.14);
      }
      if (!local && front && house && len > 8) {
        const m = len / 2;
        panel(0, m - 1.5, base, ground + 1.55, 0xbb8c6d, 1.45);
        panel(m + 1.5, len, base, ground + 1.55, 0xbb8c6d, 1.45);
        panel(m - 1.5, m + 1.5, base, ground + 1.7, 0x394643, 1.45);
      }
    });
  }
  return batch;
}

// Circular glazed OSM way 454634582. Band spacing and crown height are estimates.
function dome(batch: Batch, top: number, detail: boolean) {
  const sides = detail ? 80 : 32,
    bands = detail ? 36 : 12;
  function p(i: number, j: number) {
    const a = (i * Math.PI * 2) / sides,
      b = (j * Math.PI * 0.5) / bands,
      r = 31.8 * Math.cos(b);
    return [
      1101.715 + r * Math.cos(a),
      top - 0.1 + 20 * Math.sin(b),
      -39.95 + r * Math.sin(a),
    ];
  }
  for (let j = 0; j < bands; j++)
    for (let i = 0; i < sides; i++) {
      const m = j + (detail ? 0.78 : 1);
      batch.quad(
        [0x315961, 0x456676, 0x648893][Math.floor((j * 3) / bands)],
        p(i, j),
        p(i, m),
        p(i + 1, m),
        p(i + 1, j),
      );
      if (detail)
        batch.quad(
          [0xe2d09e, 0xf0e8dc, 0xbecdca][j % 3],
          p(i, m),
          p(i, j + 1),
          p(i + 1, j + 1),
          p(i + 1, m),
        );
    }
}
