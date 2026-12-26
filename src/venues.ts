import type { Batch } from "./architecture";
type XY = [number, number];
// Ring radii are proportions of the actual mapped outer polygon.
export function venue(
  batch: Batch,
  ring: XY[],
  height: (x: number, z: number) => number,
  detail: boolean,
  open: boolean,
) {
  const x = ring.reduce((a, v) => a + v[0], 0) / ring.length,
    z = ring.reduce((a, v) => a + v[1], 0) / ring.length;
  const ground = ring.map(([a, b]) => height(a, b)),
    base = Math.max(...ground),
    bottom = Math.min(...ground) - base - 1;
  const point = (i: number, r: number, h: number) => {
    const j = Math.floor(i),
      a = ring[j % ring.length],
      b = ring[(j + 1) % ring.length],
      t = i - j;
    return [
      x + ((a[0] - x) * (1 - t) + (b[0] - x) * t) * r,
      base + h,
      z + ((a[1] - z) * (1 - t) + (b[1] - z) * t) * r,
    ];
  };
  const crown = (i: number) =>
    open
      ? 29 + 4 * Math.cos((4 * Math.PI * i) / ring.length)
      : 24 + 1.8 * Math.sin((i * Math.PI * 2) / ring.length);
  const ivory = 0xedeae0,
    steel = 0x849baa,
    glass = 0x315961;
  for (let i = 0; i < ring.length; i++) {
    const band = (r1: number, y: number, r2: number, Y: number, c: number) =>
      batch.quad(
        c,
        point(i, r1, y),
        point(i, r2, Y),
        point(i + 1, r2, Y),
        point(i + 1, r1, y),
      );
    band(0.94, bottom, 0.94, 6, glass);
    band(0.94, 6, 1, 7, ivory);
    if (detail) {
      band(0.94, 3.35, 0.985, 3.21, 0xded4b7);
      band(0.985, 3.21, 0.985, 2.98, open ? 0x236591 : 0x268b83);
      if (i % 3 === 0) band(0.944, bottom, 0.944, 3, steel);
    }
    const n = detail ? 6 : 1;
    for (let k = 0; k < n; k++) {
      const a = i + k / n,
        b = i + (k + 1) / n,
        A = crown(a),
        B = crown(b);
      batch.quad(
        open ? 0x9cabad : 0x384b52,
        point(a, 1, 7),
        point(a, 1, A),
        point(b, 1, B),
        point(b, 1, 7),
      );
      if (detail) {
        const inset = 0.12 / n;
        batch.quad(
          ivory,
          point(a, 1.004, 7),
          point(a + inset, 1.004, 7),
          point(a + inset, 1.014, A),
          point(a, 1.014, A),
        );
        if (!open)
          for (let row = 0; row < 3; row++) {
            const low = 7 + row * 5,
              high = low + 5;
            batch.quad(
              (i + k + row) % 2 ? 0x337199 : 0xc1d1d9,
              point(a, 1.008, low),
              point(a, 1.008, low + 1.6),
              point(b, 1.008, high),
              point(b, 1.008, high - 1.6),
            );
          }
      }
      const r = open ? 0.62 : 0.76;
      batch.quad(
        k % 2 === 0 ? ivory : 0xd4d9d8,
        point(a, 1.025, A),
        point(a, r, open ? 25 : 26),
        point(b, r, open ? 25 : 26),
        point(b, 1.025, B),
      );
      batch.quad(
        steel,
        point(a, 1.025, A - 1.4),
        point(a, 1.025, A),
        point(b, 1.025, B),
        point(b, 1.025, B - 1.4),
      );
    }
    if (open) {
      const tiers = detail ? 18 : 4;
      for (let row = 0; row < tiers; row++) {
        const t = row / tiers,
          s = (row + 1) / tiers;
        band(
          0.53 + 0.4 * t,
          1 + 21 * t,
          0.53 + 0.4 * s,
          1 + 21 * s,
          [0x17548d, 0x297dba, 0xf2c145, 0x2c7751][
            (Math.floor(row / 5) + (i % 2)) % 4
          ],
        );
      }
      band(0.46, 0.8, 0.53, 1, 0x254e6b);
      batch.tri(
        0x589452,
        [x, base + 0.8, z],
        point(i, 0.46, 0.8),
        point(i + 1, 0.46, 0.8),
      );
    } else
      batch.tri(
        0xcfd8da,
        [x, base + 29, z],
        point(i, 0.76, 26),
        point(i + 1, 0.76, 26),
      );
  }
  if (open) {
    const field = (
      a: number,
      b: number,
      w: number,
      l: number,
      h: number,
      c: number,
    ) => {
      const corner = (u: number, v: number) => [
        x + u * 0.99 + v * 0.14,
        base + h,
        z + v * 0.99 - u * 0.14,
      ];
      batch.quad(
        c,
        corner(a, b),
        corner(a + w, b),
        corner(a + w, b + l),
        corner(a, b + l),
      );
    };
    for (let i = 0; i < 10; i++)
      field(-33, -51 + i * 10.2, 66, 10.2, 0.93, i % 2 ? 0x4a974b : 0x579f51);
    for (const v of [-51, 0, 51]) field(-33, v, 66, 0.38, 0.99, ivory);
    for (const u of [-33, 33]) field(u, -51, 0.38, 102, 0.99, ivory);
  }
}
