import * as T from "three";
type Point = [number, number];
export type Building = [Point[], number, number, string];
const material = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
export class Batch {
  ids: number[] = [];
  roof = 0;
  brick = 0;
  vertices: number[] = [];
  colors: number[] = [];
  tri(color: number, ...points: number[][]) {
    const c = new T.Color(color);
    for (const p of points) {
      this.vertices.push(...p);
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
export function block(
  buildings: Building[],
  detail: boolean,
  height: (x: number, z: number) => number,
) {
  const batch = new Batch();
  for (const [pts, h, seed, kind] of buildings) {
    const type = use(kind, seed),
      industrial = type === "industrial",
      house = type === "residential";
    const levels = industrial ? 1 : Math.max(1, Math.round(h / 3.3));
    const ys = pts.map(([x, z]) => height(x, z)),
      base = Math.min(...ys) - 0.6,
      ground = Math.max(...ys),
      top = ground + h;
    const wall =
      seed % 3 === 1
        ? 0xb55c3e
        : industrial
          ? 0xb0b5b2
          : house
            ? [0xf4d7ac, 0xd99668, 0xd8b69b, 0xffedcf, 0xb76e50][seed % 5]
            : 0xe1ded2;
    const roof = [0xb04b33, 0x66747c, 0x84352b, 0xa44933][seed % 4];
    batch.roof = roof;
    batch.brick = seed % 3 === 1 ? wall : 0;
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
    if (pts.length === 4 && convex && (house || industrial) && seed % 4 !== 0) {
      if (ring[0].distanceTo(ring[1]) > ring[1].distanceTo(ring[2]))
        corners.push(corners.shift()!);
      const [a, b, c, d] = corners;
      const mid = (a: number[], b: number[]) => a.map((v, i) => (v + b[i]) / 2);
      const left = mid(a, b),
        right = mid(c, d),
        hip = seed % 2 === 0 ? 0.24 : 0;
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
      panel(0, len, base, top, wall);
      if (!detail) return;
      panel(0, len, top - 0.28, top, roof, 0.035);
      panel(0, len, base, ground + 0.28, 0x947862, 0.035);
      const front = !entrance && len > 5;
      if (front) entrance = true;
      const bays = Math.floor(len / 3.1);
      for (let level = 0; level < levels; level++) {
        const floor = ground + (level * h) / levels,
          shop = type === "commercial" || (type === "mixed" && !level);
        for (let j = 0; j < bays; j++) {
          const center = ((j + 0.5) * len) / bays,
            door = front && !level && j === Math.floor(bays / 2);
          const r = industrial || shop ? 1.33 : door ? 0.66 : 0.78;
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
        if (level === 1 && front && !industrial && seed % 2) {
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
      if (!industrial && len > 5) {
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
      if (front && house && len > 8) {
        const m = len / 2;
        panel(0, m - 1.5, base, ground + 1.55, 0xbb8c6d, 1.45);
        panel(m + 1.5, len, base, ground + 1.55, 0xbb8c6d, 1.45);
        panel(m - 1.5, m + 1.5, base, ground + 1.7, 0x394643, 1.45);
      }
    });
  }
  return batch;
}
