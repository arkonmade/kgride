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
      a = ring[(j + ring.length) % ring.length],
      b = ring[(j + 1) % ring.length],
      t = i - j;
    return [
      x + ((a[0] - x) * (1 - t) + (b[0] - x) * t) * r,
      base + h,
      z + ((a[1] - z) * (1 - t) + (b[1] - z) * t) * r,
    ];
  };
  // Preserve each surveyed perimeter vertex. Facade bays subdivide by metres.
  const N = ring.length;
  const crown = (i: number) =>
    open ? 30 + 4 * Math.cos((4 * Math.PI * i) / N) : 23.8;
  const ivory = 0xe4e1d6,
    steel = 0x44535b,
    gold = 0xb18b52,
    dark = 0x222e34;
  const stroke = (a: number[], b: number[], w: number, c: number) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      l = Math.hypot(dx, dy, dz) || 1;
    const horizontal = Math.hypot(dx, dz);
    const v =
      horizontal > 0.0001 ? [-dz / horizontal, 0, dx / horizontal] : [1, 0, 0];
    const u = [
      dy * v[2] - dz * v[1],
      dz * v[0] - dx * v[2],
      dx * v[1] - dy * v[0],
    ].map((k) => k / l);
    const corner = (p: number[], j: number) =>
      p.map(
        (k, h) =>
          k + (w * ((j & 1 ? 1 : -1) * u[h] + (j & 2 ? 1 : -1) * v[h])) / 2,
      );
    for (const [j, k] of [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
    ])
      batch.quad(c, corner(a, j), corner(a, k), corner(b, k), corner(b, j));
  };
  for (let i = 0; i < N; i++) {
    const len = Math.hypot(
      ring[i][0] - ring[(i + 1) % N][0],
      ring[i][1] - ring[(i + 1) % N][1],
    );
    const band = (r: number, y: number, R: number, Y: number, c: number) =>
      batch.quad(
        c,
        point(i, r, y),
        point(i, R, Y),
        point(i + 1, R, Y),
        point(i + 1, r, y),
      );
    const n = Math.max(1, Math.round(len / (open ? 5 : 4.6)));
    const r = open ? 0.62 : 0.76;
    const canopy = open ? 7 : 5.7;
    band(0.925, bottom, 0.925, canopy, 0x384b52);
    band(0.925, canopy, 1.057, canopy, dark);
    band(1.057, canopy, 1.057, canopy + 0.45, open ? ivory : 0xab9b83);
    band(1.057, canopy + 0.45, 0.97, canopy + 0.45, 0x636a68);
    band(0.97, canopy + 0.45, 0.97, open ? 10 : 14, 0x315961);
    const start = open ? 10 : 14;
    for (let k = 0; k < n; k++) {
      const t = (v: number) => i + (k + v) / n;
      const P = (v: number, y: number, R = 1) => point(t(v), R, y);
      const face = (
        l: number,
        L: number,
        h: number,
        H: number,
        R: number,
        c: number,
      ) => batch.quad(c, P(l, h, R), P(l, H, R), P(L, H, R), P(L, h, R));
      const A = crown(t(0)),
        B = crown(t(1));
      batch.quad(
        open ? 0x696e72 : 0x414447,
        P(0, start, 0.98),
        P(0, A, 0.98),
        P(1, B, 0.98),
        P(1, start, 0.98),
      );
      batch.quad(
        ivory,
        P(0, A, 1.028),
        P(0, open ? 25 : 26, r),
        P(1, open ? 25 : 26, r),
        P(1, B, 1.028),
      );
      batch.quad(
        open ? ivory : steel,
        P(0, A - 0.65, 1.028),
        P(0, A, 1.028),
        P(1, B, 1.028),
        P(1, B - 0.65, 1.028),
      );
      if (!detail) {
        // Keep the silhouettes and principal structure when viewed across the avenue.
        if (k % 2 === 0)
          stroke(P(0, bottom, 1.036), P(0, canopy, 1.036), 0.52, ivory);
        const shade = open ? 0xcac8be : gold;
        stroke(P(0, start), P(0.5, A), open ? 0.76 : 0.33, shade);
        stroke(P(1, start), P(0.5, B), open ? 0.76 : 0.33, shade);
        if (open) face(0, 1, start, A, 0.985, 0xaaa9a4);
        continue;
      }
      const foot = P(0, 0, 1.036);
      const g = height(foot[0], foot[2]) - base;
      stroke(
        P(0, g - 0.35, 1.036),
        P(0, canopy, 1.036),
        open ? 0.62 : 0.42,
        open ? 0xbfc4c1 : 0x95816a,
      );
      stroke(
        P(0, canopy - 0.32, 1.036),
        P(0, canopy - 0.32, 0.925),
        0.33,
        steel,
      );
      for (let m = 0; m < 3; m++) {
        face(m / 3, m / 3 + 0.019, bottom, canopy, 0.927, 0x9ea9a7);
        face(m / 3, m / 3 + 0.014, canopy + 0.45, start, 0.972, dark);
      }
      for (const h of [canopy + 1.4, canopy + 3.95, canopy + 6.2])
        if (h < start) face(0, 1, h, h + 0.075, 0.973, steel);
      const door = P(0.5, 0, 0.925);
      const sill = height(door[0], door[2]) - base;
      face(0, 1, sill - 0.18, sill + 0.18, 0.928, steel);
      face(0, 1, sill + 2.9, sill + 3.12, 0.928, 0xb6a684);
      for (const j of [0.27, 0.5, 0.73])
        face(j, j + 0.019, sill, sill + 2.9, 0.93, 0xc3caca);
      for (const j of [0.3, 0.55])
        face(j, j + 0.14, sill + 2.15, sill + 2.28, 0.933, 0xa5b9b8);
      face(
        0.08,
        0.92,
        sill + 3.2,
        sill + 4.75,
        0.928,
        k % 3 ? 0x8d6841 : 0x936347,
      );
      for (const j of [0.44, 0.54])
        face(j, j + 0.018, sill + 1.05, sill + 1.98, 0.93, ivory);
      // Roof seams, parapet and perimeter safety rail
      stroke(
        P(0, A + 0.06, 1.028),
        P(0, open ? 25.1 : 26.1, r),
        0.14,
        0xb8b9b4,
      );
      face(0, 0.018, canopy + 0.45, canopy + 1.55, 1.051, steel);
      for (const h of [0.74, 1.12, 1.55])
        face(0, 1, canopy + h, canopy + h + 0.045, 1.051, steel);
      if (open) {
        // Folded screen and crossed structural braces over the recessed concourse.
        stroke(
          P(0, 9.7, 0.996),
          P(0.5, (A + B) / 2 - 0.55, 1.013),
          0.32,
          ivory,
        );
        stroke(
          P(1, 9.7, 0.996),
          P(0.5, (A + B) / 2 - 0.55, 1.013),
          0.32,
          ivory,
        );
        for (let q = 0; q < 5; q++) {
          const h = (v: number) => 10 + ((A + (B - A) * v - 10) * q) / 5;
          const H = (v: number) =>
            10 + ((A + (B - A) * v - 10) * (q + 0.92)) / 5;
          // Perforated screen impression over the folded backing.
          for (let row = 0; row < 4; row++) {
            const y = (v: number) => h(v) + (H(v) - h(v)) * (row / 4);
            const apex = y(0.5) + (q % 2 ? -0.49 : 0.49);
            for (const v of [0, 1]) {
              batch.quad(
                0xe4ddcc,
                P(v, y(v), 1.016),
                P(0.5, apex, 1.016),
                P(0.5, apex + 0.16, 1.016),
                P(v, y(v) + 0.16, 1.016),
              );
            }
          }
          const u = (k + q) % 2 ? 0.18 : 0.82;
          batch.quad(
            0xd5d0c2,
            P(0, h(0)),
            P(u, h(u), 1.009),
            P(u, H(u), 1.009),
            P(0, H(0)),
          );
          batch.quad(
            0xa6a69e,
            P(u, h(u), 1.009),
            P(1, h(1)),
            P(1, H(1)),
            P(u, H(u), 1.009),
          );
        }
        stroke(P(0, g - 0.25, 1.036), P(0.42, 9.9), 0.45, ivory);
      } else {
        // Offset metalwork over glazed ribbon, in two stacked courses.
        for (let row = 0; row < 2; row++) {
          const h = 14 + row * 4.65;
          const bar = (
            a: number,
            b: number,
            c: number,
            d: number,
            w: number,
            color: number,
          ) => {
            const u = ((c - a) * len) / n,
              v = d - b,
              l = Math.hypot(u, v);
            const dx = (((w * v) / l) * n) / len,
              dy = (-w * u) / l;
            batch.quad(
              color,
              P(a - dx, h + b - dy, 1.005),
              P(a + dx, h + b + dy, 1.005),
              P(c + dx, h + d + dy, 1.005),
              P(c - dx, h + d - dy, 1.005),
            );
          };
          if ((i * n + k + row) % 5 === 0) {
            for (let radius = 0.1; radius < 0.51; radius += 0.095)
              for (let j = 0; j < 20; j++) {
                const a = (j * Math.PI) / 10,
                  b = a + Math.PI / 10;
                bar(
                  0.5 + radius * Math.cos(a),
                  2.32 + 4.6 * radius * Math.sin(a),
                  0.5 + radius * Math.cos(b),
                  2.32 + 4.6 * radius * Math.sin(b),
                  0.105,
                  gold,
                );
              }
          } else
            for (let j = 0; j < 6; j++) {
              const v = j / 6,
                shift = (k + row) % 2 ? 0.29 : -0.29;
              const a = 0.05 + v * 0.76 + (shift < 0 ? 0.18 : 0);
              bar(a, 0, a + shift, 2.3, 0.16, j % 2 ? 0xd0b68c : 0xb69260);
              bar(a + shift, 2.3, a, 4.6, 0.16, j % 2 ? 0xd0b68c : 0xb69260);
            }
          face(0, 1, h, h + 0.11, 1.008, 0x826642);
          face(0, 0.024, h, h + 4.64, 1.009, 0x877557);
        }
      }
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
  if (detail) {
    // Original unbranded, outlined block capitals facing the avenue.
    const letters: Record<string, string> = {
      A: "0039 3960 1252",
      B: "0009 0959 5968 6866 6655 5505 5564 6461 6150 5000",
      K: "0009 0469 2450",
      R: "0009 0959 5968 6866 6655 5505 2550",
      E: "0009 0969 0555 0060",
      N: "0009 0960 6069",
      M: "0009 0934 3469 6960",
      H: "0009 0565 6069",
      O: "1001 0108 0819 1959 5968 6861 6150 5010",
    };

    const name = open ? "AMAHORO" : "BK ARENA";
    let best = 0;
    for (let i = 1; i < N; i++)
      if (ring[i][0] + ring[i][1] < ring[best][0] + ring[best][1]) best = i;
    if (!open) best = 15;
    const tangent = (best + 1) % N,
      prev = (best + N - 1) % N;
    const length = Math.hypot(
      ring[tangent][0] - ring[prev][0],
      ring[tangent][1] - ring[prev][1],
    );
    const tx = (ring[prev][0] - ring[tangent][0]) / length,
      tz = (ring[prev][1] - ring[tangent][1]) / length;
    const o = point(best, 1.073, open ? 7 : 5.75);
    // Continuous beam and brackets tie the freestanding letters back to the canopy.
    const end = (f: number) => [o[0] + tx * f, o[1] - 0.08, o[2] + tz * f];
    stroke(end(-14), end(14), 0.38, steel);
    for (let f = -12; f <= 12; f += 3) {
      const q = end(f);
      stroke(
        q,
        [q[0] + (x - o[0]) * 0.108, q[1], q[2] + (z - o[2]) * 0.108],
        0.19,
        steel,
      );
    }
    for (let i = 0; i < name.length; i++) {
      const p = (u: string, v: string) => {
        const f =
          (i * 9 + Number(u) - name.length * 4.5) * (open ? -0.38 : 0.38);
        return [o[0] + tx * f, o[1] + Number(v) * 0.37, o[2] + tz * f];
      };
      for (const [a, b, c, d] of letters[name[i]]?.split(" ") ?? [])
        stroke(p(a, b), p(c, d), 0.41, 0xfff5df);
    }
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
