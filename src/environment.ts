import * as T from "three";
import type { MapData } from "./world";
export function environment(
  scene: T.Group,
  data: MapData,
  height: (x: number, z: number) => number,
  west: number,
  north: number,
  detail: boolean,
) {
  const ground = (x: number, z: number, h = 0) => [x, height(x, z) + h, z];
  const poles: T.Matrix4[] = [],
    lights: T.Matrix4[] = [],
    signs: T.Matrix4[] = [];
  const owns = (x: number, z: number) =>
    x >= west && x < west + 250 && z >= north && z < north + 250;
  const points = data.trees.filter(([x, z]) => owns(x, z));
  for (const [x, z, X, Z, w] of data.roads) {
    const len = Math.hypot(X - x, Z - z),
      dx = (X - x) / len,
      dz = (Z - z) / len;
    const point = (s: number, t: number, h: number) =>
      ground(x + s * dx - t * dz, z + s * dz + t * dx, h);
    if (w >= 6) {
      for (let s = 9; s < len - 5; s += 19)
        for (const side of [-1, 1]) {
          const [tx, , tz] = point(s, side * (w / 2 + 2.4), 0);
          if (!owns(tx, tz)) continue;
          if (
            data.roads.some(([a, b, c, d, r]) => {
              const u = c - a,
                v = d - b,
                t = T.MathUtils.clamp(
                  ((tx - a) * u + (tz - b) * v) / (u * u + v * v),
                  0,
                  1,
                );
              return Math.hypot(tx - a - u * t, tz - b - v * t) < r / 2 + 1;
            })
          )
            continue;
          if (side === 1 && Math.floor(s / 19) % 2 === 0) {
            const y = height(tx, tz);
            poles.push(new T.Matrix4().makeTranslation(tx, y + 3.3, tz));
            lights.push(
              new T.Matrix4()
                .makeRotationY(-Math.atan2(dz, dx))
                .setPosition(tx + dz * 0.48, y + 6.6, tz - dx * 0.48),
            );
            if (s === 9)
              signs.push(
                new T.Matrix4()
                  .makeRotationY(-Math.atan2(dz, dx))
                  .setPosition(tx, y + 2.5, tz),
              );
          } else points.push([tx, tz]);
        }
    }
  }
  if (!detail) return points;
  const trees = new T.InstancedMesh(
    new T.IcosahedronGeometry(2.6, detail ? 1 : 0),
    new T.MeshLambertMaterial({ color: 0x56813a, flatShading: true }),
    points.length,
  );
  const trunks = new T.InstancedMesh(
    new T.CylinderGeometry(0.14, 0.27, 4, 6),
    new T.MeshLambertMaterial({ color: 0x714832 }),
    points.length,
  );
  points.forEach(([x, z], i) => {
    const y = height(x, z);
    trunks.setMatrixAt(i, new T.Matrix4().makeTranslation(x, y + 1.9, z));
    trees.setColorAt(i, new T.Color([0xc2e584, 0x92bd74, 0xffffff][i % 3]));
  });
  scene.add(trunks);
  points.forEach(([x, z], i) => {
    const r = 0.74 + (i % 7) * 0.1;
    trees.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(r, i % 4 === 0 ? 1.6 : 0.65 + r * 0.24, r)
        .setPosition(x, height(x, z) + 4.6, z),
    );
  });
  trees.castShadow = trunks.castShadow = true;
  scene.add(trees);
  function streetPart(
    matrices: T.Matrix4[],
    g: T.BufferGeometry,
    color: number,
  ) {
    const mesh = new T.InstancedMesh(
      g,
      new T.MeshLambertMaterial({ color }),
      matrices.length,
    );
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.castShadow = true;
    scene.add(mesh);
  }
  streetPart(poles, new T.CylinderGeometry(0.05, 0.11, 6.6, 6), 0x495055);
  streetPart(lights, new T.BoxGeometry(0.34, 0.18, 1.35), 0xeae2cf);
  streetPart(signs, new T.BoxGeometry(0.24, 0.68, 1.24), 0x147560);
  return points.concat(
    poles.map((m) => [m.elements[12], m.elements[14]] as [number, number]),
  );
}
