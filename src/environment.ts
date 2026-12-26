import { plant, palms } from "./vegetation";
import * as T from "three";
import type { MapData } from "./world";
export function environment(
  scene: T.Group,
  data: MapData,
  height: (x: number, z: number) => number,
  west: number,
  north: number,
  level: number,
  garden: [number, number][],
) {
  const ground = (x: number, z: number, h = 0) => [x, height(x, z) + h, z];
  const poles: T.Matrix4[] = [],
    lights: T.Matrix4[] = [],
    signs: T.Matrix4[] = [];
  const owns = (x: number, z: number) =>
    x >= west && x < west + 250 && z >= north && z < north + 250;
  const shrubs: [number, number][] = [];
  const signText: string[] = [];
  const accents: [number, number][] = [];
  const points = data.trees
    .filter(([x, z]) => owns(x, z))
    .map(([x, z]): [number, number] => {
      // Retain source coordinates in the manifest. Resolve contradictory tree and carriageway tags only in expanded regions.
      if (z >= -1500 && x < 2000 && x >= -1250) return [x, z];
      let closest = Infinity,
        placed: [number, number] = [x, z];
      for (const [a, b, c, d, width] of data.roads) {
        if (width < 4) continue;
        const u = c - a,
          v = d - b,
          L = Math.hypot(u, v);
        if (!L) continue;
        const t = T.MathUtils.clamp(
          ((x - a) * u + (z - b) * v) / (L * L),
          0,
          1,
        );
        const h = x - a - t * u,
          k = z - b - t * v,
          dist = Math.hypot(h, k);
        if (dist >= closest || dist > width * 0.5) continue;
        closest = dist;
        const offset =
          ((width * 0.5 + 2.35) * (u * k - v * h >= 0 ? 1 : -1)) / L;
        placed = [a + t * u - v * offset, b + t * v + u * offset];
      }
      return placed;
    });
  for (const [x, z, X, Z, w, name] of data.roads) {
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
          if (name === "KG 17 Avenue" && tx > 3230 && tx < 3540 && side < 0)
            continue;
          const corridor =
            name === "KG 2 Avenue" && z >= -208.03 && Z <= 195.99;
          if (level && s + 4 < len - 2) {
            for (let k = 0; k < 4; k++) {
              const [a, , b] = point(s + k * 1.45, side * (w / 2 + 3.75), 0);
              if (
                owns(a, b) &&
                !data.roads.some(([u, v, U, V, r]) => {
                  const dx = U - u,
                    dz = V - v,
                    f = T.MathUtils.clamp(
                      ((a - u) * dx + (b - v) * dz) / (dx * dx + dz * dz),
                      0,
                      1,
                    );
                  return (
                    Math.hypot(a - u - f * dx, b - v - f * dz) < r / 2 + 1.6
                  );
                })
              )
                shrubs.push([a, b]);
            }
          }
          if (side === 1 && Math.floor(s / 19) % 2 === 0) {
            const y = height(tx, tz);
            poles.push(new T.Matrix4().makeTranslation(tx, y + 3.3, tz));
            lights.push(
              new T.Matrix4()
                .makeRotationY(-Math.atan2(dz, dx))
                .setPosition(tx + dz * 0.48, y + 6.6, tz - dx * 0.48),
            );
            if (s === 9 && name) {
              signText.push(name);
              signs.push(
                new T.Matrix4()
                  .makeRotationY(-Math.atan2(dz, dx))
                  .setPosition(tx, y + 2.5, tz),
              );
            }
          } else if (
            corridor &&
            side < 0 &&
            Math.round(z) % 3 !== 0 &&
            level > 0
          )
            accents.push([tx, tz]);
          else points.push([tx, tz]);
        }
    }
  }
  const obstacles = points.concat(accents);
  for (const [u, v] of garden) {
    if (u > 3170 && u < 3570 && v > -390 && v < -60) {
      shrubs.push([u, v]);
      if (
        Math.abs((u - 3427) * 0.76 - (v + 309) * 0.65) > 25 &&
        Math.floor(u) % 7 === 0
      )
        accents.push([u, v]);
    } else points.push([u, v]);
  }
  palms(scene, accents, height);
  plant(scene, points, height, level, shrubs);
  if (!level) return points;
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
  if (signs.length) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64 * signs.length;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#126a58";
    ctx.fillRect(0, 0, 256, canvas.height);
    ctx.fillStyle = ctx.strokeStyle = "#f6f8eb";
    ctx.lineWidth = 3;
    ctx.font = "bold 27px Arial";
    ctx.textAlign = "center";
    const geometry = new T.BufferGeometry(),
      vertices: number[] = [],
      uv: number[] = [];
    signs.forEach((m, i) => {
      ctx.strokeRect(4, 64 * i + 4, 248, 56);
      ctx.fillText(signText[i], 128, i * 64 + 42, 228);
      for (const side of [-1, 1])
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 0],
          [1, 1],
          [0, 1],
        ]) {
          const p = new T.Vector3(
            side * 0.12,
            (v - 0.5) * 0.47,
            -side * (u - 0.5) * 1.88,
          ).applyMatrix4(m);
          vertices.push(...p.toArray());
          uv.push(u, 1 - (i + 1 - v) / signs.length);
        }
    });
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    scene.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ map })));
  }
  return obstacles.concat(
    poles.map((m) => [m.elements[12], m.elements[14]] as [number, number]),
  );
}
