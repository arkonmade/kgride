import type { Batch, Building } from "./architecture";
import type { Road } from "./roads";
type Point = [number, number];
type Barrier = [number, number, number, number, string];
function distance(
  x: number,
  z: number,
  [a, b, c, d]: [number, number, number, number, ...unknown[]],
) {
  const dx = c - a,
    dz = d - b,
    t = Math.min(
      1,
      Math.max(0, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)),
    );
  return Math.hypot(x - a - t * dx, z - b - t * dz);
}
// Mapped barriers take precedence. Estimated frontages stop at driveways.
export function frontage(
  batch: Batch,
  roads: Road[],
  buildings: Building[],
  barriers: Barrier[],
  gates: Point[],
  west: number,
  north: number,
  height: (x: number, z: number) => number,
) {
  const walls: Barrier[] = [];
  const garden: Point[] = [],
    paths: Road[] = [];
  function span(
    x: number,
    z: number,
    X: number,
    Z: number,
    kind: string,
    mapped = false,
  ) {
    const cx = (x + X) / 2,
      cz = (z + Z) / 2;
    if (cx < west || cx >= west + 250 || cz < north || cz >= north + 250)
      return;
    const fence = kind.endsWith("fence"),
      gate = kind === "gate";
    const H = gate ? 1.88 : fence ? 0.58 : 1.5;
    function p(f: number, h: number) {
      const a = x + (X - x) * f,
        b = z + (Z - z) * f;
      return [a, height(a, b) + h, b];
    }
    function panel(
      start: number,
      end: number,
      bottom: number,
      top: number,
      color: number,
    ) {
      batch.quad(
        color,
        p(start, bottom),
        p(start, top),
        p(end, top),
        p(end, bottom),
      );
    }
    const bay = Math.abs(Math.floor(cx / 24) + Math.floor(cz / 24)) % 4;
    const metal = [0x244444, 0x54423b, 0x253039, 0x374942][bay];
    panel(
      0,
      1,
      -0.32,
      H,
      gate
        ? metal
        : fence
          ? 0xa99178
          : [0xbb8c6d, 0xc99573, 0xb4775a, 0xdac1a0][bay],
    );
    panel(0, 1, H, H + 0.09, gate ? 0x475554 : 0xede0ca);
    if (fence || gate) {
      const n = Math.ceil(Math.hypot(X - x, Z - z) / 0.19);
      for (let j = 0; j < n; j++)
        panel(j / n, (j + 0.21) / n, H + 0.09, 1.98, 0x39413f);
      panel(0, 1, 1.92, 2, 0x353e3d);
      if (gate) {
        const rail = (s: number, h: number) => {
          const q = p(s, h);
          q[0] += (Z - z) * 0.012;
          q[2] -= (X - x) * 0.012;
          return q;
        };
        for (const h of [0.23, 1.52])
          batch.quad(
            0xb58b5f,
            rail(0, h),
            rail(0, h + 0.055),
            rail(1, h + 0.055),
            rail(1, h),
          );
      }
    }
    const dx = X - x,
      dz = Z - z,
      len = Math.hypot(dx, dz) || 1;
    function cap(f: number) {
      const q = p(f, H + 0.09);
      q[0] += (0.23 * dz) / len;
      q[2] -= (0.23 * dx) / len;
      return q;
    }
    batch.quad(0xe0cfad, p(0, H + 0.09), p(1, H + 0.09), cap(1), cap(0));
    if (gate || fence) {
      const dx = X - x,
        dz = Z - z,
        L = Math.hypot(dx, dz) || 1;
      for (const end of gate ? [0, 1] : [0]) {
        const at = (s: number, u: number, h: number) => [
          x + dx * end + (dx * s + dz * u) / L,
          height(x + dx * end, z + dz * end) + h,
          z + dz * end + (dz * s - dx * u) / L,
        ];
        for (const f of [-1, 1]) {
          batch.quad(
            0xd2b48d,
            at(-0.16, 0.16 * f, -0.1),
            at(-0.16, 0.16 * f, 2.16),
            at(0.16, 0.16 * f, 2.16),
            at(0.16, 0.16 * f, -0.1),
          );
          batch.quad(
            0xb69370,
            at(0.16 * f, -0.16, -0.1),
            at(0.16 * f, -0.16, 2.16),
            at(0.16 * f, 0.16, 2.16),
            at(0.16 * f, 0.16, -0.1),
          );
        }
        batch.quad(
          0xe9d6b4,
          at(-0.21, -0.21, 2.16),
          at(0.21, -0.21, 2.16),
          at(0.21, 0.21, 2.16),
          at(-0.21, 0.21, 2.16),
        );
      }
    }
    // Only mapped barriers may block a previously open ride.
    if ((mapped || kind.startsWith("pilot")) && !gate)
      walls.push([x, z, X, Z, kind]);
  }
  for (const [x, z, X, Z, kind] of barriers) {
    const n = Math.ceil(Math.hypot(X - x, Z - z) / 2);
    for (let j = 0; j < n; j++) {
      const a = x + ((X - x) * j) / n,
        b = z + ((Z - z) * j) / n;
      span(
        a,
        b,
        a + (X - x) / n,
        b + (Z - z) / n,
        gates.some(([u, v]) => Math.hypot(u - a, v - b) < 1.7) ? "gate" : kind,
        true,
      );
    }
  }
  // Only nearby footprints can affect the 36 m frontage test or its garden.
  const boxes = buildings.map(([pts]) => {
    const xs = pts.map((p) => p[0]),
      zs = pts.map((p) => p[1]);
    return {
      pts,
      left: Math.min(...xs) - 36,
      right: Math.max(...xs) + 36,
      top: Math.min(...zs) - 36,
      bottom: Math.max(...zs) + 36,
    };
  });
  for (const road of roads) {
    if (road[5] === "KG 17 Avenue" && road[0] > 3170 && road[0] < 3670)
      continue;
    const pilot =
      road[5] === "KG 2 Avenue" && road[1] >= -208.03 && road[3] <= 195.99;

    const [x, z, X, Z, w] = road;
    const len = Math.hypot(X - x, Z - z);
    if (w < 6 || len < 12) continue;
    const dx = (X - x) / len,
      dz = (Z - z) / len;
    for (const side of [-1, 1]) {
      const at = (s: number): Point => [
        x + s * dx - side * dz * (w / 2 + 5.4),
        z + s * dz + side * dx * (w / 2 + 5.4),
      ];
      const n = Math.ceil((len - 3) / 3);
      for (let j = 0; j < n; j++) {
        const s = 1.5 + ((len - 3) * j) / n,
          e = 1.5 + ((len - 3) * (j + 1)) / n;
        const [a, b] = at((s + e) / 2);
        if (roads.some((r) => r !== road && distance(a, b, r) < r[4] / 2 + 3))
          continue;
        if (barriers.some((r) => distance(a, b, r) < 6)) continue;
        let near = false,
          blocked = false;
        const nearby = boxes.filter(
          (box) =>
            a >= box.left && a <= box.right && b >= box.top && b <= box.bottom,
        );
        for (const { pts } of nearby) {
          for (let k = 0; k < pts.length; k++) {
            const [px, pz] = pts[k],
              d = Math.hypot(px - a, pz - b);
            if (d < 36) near = true;
            if (
              d < 18 &&
              distance(a, b, [px, pz, ...pts[(k + 1) % pts.length]] as [
                number,
                number,
                number,
                number,
              ]) < 2
            )
              blocked = true;
          }
        }
        if (!near || blocked) continue;
        // Reject a proposed frontage that enters a concave footprint.
        if (nearby.some(({ pts }) => inside(pts, a, b))) continue;

        const gateway = j === Math.floor(n * 0.52);
        if (gateway)
          paths.push([
            a,
            b,
            a + side * dz * 3.75,
            b - side * dx * 3.75,
            2.7,
            "",
          ]);
        if (!gateway && j % 4 === 1) {
          const gx = a - side * dz * 2.6,
            gz = b + side * dx * 2.6;
          const clear = nearby.every(
            ({ pts }) =>
              !pts.some(([px, pz]) => Math.hypot(gx - px, gz - pz) < 4),
          );
          if (
            clear &&
            !nearby.some(({ pts }) => inside(pts, gx, gz)) &&
            roads.every((r) => distance(gx, gz, r) > r[4] / 2 + 2) &&
            gx >= west &&
            gx < west + 250 &&
            gz >= north &&
            gz < north + 250
          )
            garden.push([gx, gz]);
        }
        span(
          ...at(s),
          ...at(e),
          j === Math.floor(n * 0.52)
            ? "gate"
            : Math.floor(Math.abs(x + z)) % 2
              ? pilot
                ? "pilot-fence"
                : "fence"
              : pilot
                ? "pilot-wall"
                : "wall",
        );
      }
    }
  }
  return { walls, garden, paths };
}

function inside(pts: Point[], x: number, z: number) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i],
      [c, d] = pts[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
