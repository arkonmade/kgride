import type { Batch } from "./architecture";
import type { Road } from "./roads";

export function precinct(x: number, z: number) {
  return x > 3170 && x < 3670 && z > -455 && z < 155;
}
export function avenue(x: number, z: number, name: string) {
  return name === "KG 17 Avenue" && precinct(x, z);
}

// Local axes follow the avenue. Fixtures and beds are design estimates.
// One owning tile per fixture, with an access-road exclusion test.
export function grounds(
  batch: Batch,
  west: number,
  north: number,
  roads: Road[],
  height: (x: number, z: number) => number,
  garden: number[][],
  walls: [number, number, number, number, string][],
) {
  if (west > 3550 || west < 3000 || north < -500 || north > 0) return;
  const s = 0.65,
    c = Math.sqrt(1 - s * s);
  function fixture(x: number, z: number, kind: string) {
    if (x < west || x >= west + 250 || z < north || z >= north + 250) return;
    const bed = kind === "bed";
    if (
      roads.some(([a, b, u, v, w]) => {
        const dx = u - a,
          dz = v - b,
          t = Math.max(
            0,
            Math.min(
              1,
              ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1),
            ),
          );
        return (
          Math.hypot(a + t * dx - x, b + t * dz - z) <
          w / 2 + (bed ? 3.6 : 0.65)
        );
      })
    )
      return;
    const p = (a: number, b: number, h: number) => {
      const X = x + c * a + s * b,
        Z = z - s * a + c * b;
      return [X, height(X, Z) + h, Z];
    };
    function slab(
      a: number,
      b: number,
      w: number,
      d: number,
      y: number,
      h: number,
      color: number,
    ) {
      const q = [
        [a - w / 2, b - d / 2],
        [a + w / 2, b - d / 2],
        [a + w / 2, b + d / 2],
        [a - w / 2, b + d / 2],
      ];
      const row = (l: number) => q.map(([u, v]) => p(u, v, l));
      const lo = row(y),
        hi = row(y + h);
      batch.quad(color, hi[0], hi[1], hi[2], hi[3]);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        batch.quad(color, lo[i], lo[j], hi[j], hi[i]);
      }
    }
    const metal = 0x39464b;
    const half = bed ? 3.1 : kind === "rail" ? 1.275 : 0.09;
    for (const offset of bed
      ? [-1.76, -1.25, -0.75, -0.25, 0.25, 0.75, 1.25]
      : [0]) {
      const [a, , b] = p(-half, offset, 0),
        [u, , v] = p(half, offset, 0);
      walls.push([a, b, u, v, kind]);
    }
    if (kind === "utility") {
      slab(0, 0, 0.18, 0.18, -0.12, 7.85, 0x81796c);
      for (const h of [7.2, 7.52]) slab(0, 0, 0.52, 0.12, h, 0.08, metal);
    } else if (bed) {
      slab(0, 0, 6.2, 2.6, -0.23, 0.61, 0xb3aba0);
      slab(0, 0, 5.9, 2.33, 0.38, 0.048, 0x604735);
      for (let j = -2; j <= 2; j++) {
        const [u, , v] = p(j, 0.1, 0);
        garden.push([u, v]);
      }
      for (const j of [-2, 2]) {
        slab(j, -1.45, 0.14, 0.6, 0, 0.46, metal);
      }
      for (let j = 0; j < 4; j++)
        slab(0, -1.3 - j * 0.14, 4.7, 0.12, 0.46, 0.07, 0x925d39);
    } else if (kind === "light") {
      slab(0, 0, 0.36, 0.36, -0.2, 0.65, metal);
      slab(0, 0, 0.13, 0.13, 0, 6.1, metal);
      slab(0.42, 0, 0.76, 0.07, 2.8, 2.06, x % 4 < 2 ? 0x226883 : 0xbd8542);
      for (let j = 0; j < 4; j++)
        slab(0.42, -0.046, 0.63, 0.03, 3 + j * 0.17, 0.055, 0xf3e6c4);
      slab(0, 0, 1.8, 0.39, 6, 0.12, 0xd7d3c6);
      slab(0, 0, 1.9, 0.44, 6.13, 0.08, metal);
    } else if (kind === "rail") {
      slab(0, 0, 2.55, 0.16, 0, 0.18, 0x968f80);
      for (let i = -7; i <= 7; i++)
        slab(i * 0.17, 0, 0.036, 0.05, 0.16, 1.66, metal);
      for (const h of [0.31, 1.59]) slab(0, 0, 2.55, 0.055, h, 0.065, metal);
      slab(-1.26, 0, 0.092, 0.092, -0.15, 2.06, metal);
    } else {
      slab(0, 0, 0.17, 0.17, -0.1, 0.94, metal);
      slab(0, 0, 0.178, 0.178, 0.7, 0.07, 0xe2dcc6);
    }
  }
  // Estimated shop-side span anchored to three KG 17 pavement offsets.
  if (west === 3250 && north === -500) {
    const poles = [
      [3387.4, -281.9],
      [3422.5, -314.4],
      [3452.6, -339.8],
    ];
    for (const [i, [x, z]] of poles.entries()) {
      fixture(x, z, "utility");
      if (!i) continue;
      const [a, b] = poles[i - 1],
        y = height(x, z) + 7.2,
        h = height(a, b) + 7.2;
      for (const offset of [0, 0.32]) {
        const wire = (t: number, d: number) => [
          a + (x - a) * t,
          h + (y - h) * t - 2.8 * t * (1 - t) + offset + d,
          b + (z - b) * t,
        ];
        for (let j = 0; j < 12; j++)
          batch.quad(
            0x383738,
            wire(j / 12, 0),
            wire(j / 12, 0.032),
            wire((j + 1) / 12, 0.032),
            wire((j + 1) / 12, 0),
          );
      }
    }
  }
  for (const [X, Z, span] of [
    [3427, -309, 54],
    [3254, -117, 36],
  ]) {
    const add = (u: number, v: number, k: string) =>
      fixture(X + c * u + s * v, Z - s * u + c * v, k);
    for (const sign of [-1, 1]) {
      for (let i = 9; i < span; i += 2.55) add(sign * i, 13, "rail");
      for (let i = 0; i < 3; i++) {
        add(sign * (11 + 10 * i), 23, "bed");
        add(sign * (13 + 11 * i), 37, "light");
        if (i === 2) add(sign * (12 + 11 * i), 50, "bed");
      }
      for (let i = 2; i <= 7; i += 1.65) add(sign * i, 13, "post");
    }
  }
}
