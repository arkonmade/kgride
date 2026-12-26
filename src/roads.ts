import { finish } from "./materials";
import type { Building } from "./architecture";
import * as T from "three";
import type { MapData } from "./world";
export type Road = MapData["roads"][number];
// Composite by surface class across all ways so joins cannot stack coplanar faces.
export type Cover = [string, [number, number][]];
function coverOrder(k: string) {
  return k === "water" || k === "stream"
    ? 3
    : k === "golf_course"
      ? 0
      : ["fairway", "green", "bunker", "tee"].includes(k)
        ? 2
        : 1;
}
export function paint(
  roads: Road[],
  x: number,
  z: number,
  size: number,
  buildings: Building[],
  paths: Road[],
  walls: [number, number, number, number, string][],
  cover: Cover[] = [],
) {
  const canvas = new OffscreenCanvas(size, size),
    ctx = canvas.getContext("2d")!;
  const scale = size / 256;
  ctx.setTransform(scale, 0, 0, scale, (3 - x) * scale, (3 - z) * scale);
  ctx.fillStyle =
    z < -1500
      ? x >= 900
        ? "#7e9d59"
        : "#879264"
      : x >= 3000
        ? "#a69476"
        : "#839357";
  ctx.fillRect(x - 3, z - 3, 256, 256);
  for (const [kind, ring] of cover
    .slice()
    .sort(([a], [b]) => coverOrder(a) - coverOrder(b))) {
    const palette: Record<string, string> = {
      grass: "#8ca666",
      golf_course: "#759450",
      fairway: "#9ebb68",
      green: "#aac871",
      tee: "#99bc6c",
      bunker: "#d8c49c",
      rough: "#779b50",
      scrub: "#728c50",
      farmland: "#b19c68",
      swimming_pool: "#5b9db6",
      meadow: "#91aa62",
      forest: "#506f40",
      wood: "#557741",
      park: "#749b56",
      water: "#508497",
      pitch: "#769955",
      commercial: "#b8a38b",
      industrial: "#a3917a",
      wetland: "#668575",
    };
    if (!palette[kind] && kind !== "stream") continue;
    ctx.beginPath();
    for (const [u, v] of ring) ctx.lineTo(u, v);
    if (kind === "stream") {
      ctx.strokeStyle = "#538595";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.fillStyle = palette[kind];
      ctx.fill();
    }
  }
  if (x >= 3000 && x <= 3500 && z >= -500 && z <= 0) {
    // Plaza paving follows the axis of the two approaches. Road strokes retain priority.
    for (const [X, Z] of [
      [3427, -309],
      [3254, -117],
    ]) {
      ctx.save();
      ctx.translate(X, Z);
      ctx.rotate(-0.7076);
      ctx.fillStyle = "#c2bcb0";
      ctx.fillRect(-46, 4, 92, 74);
      for (let j = -44; j < 45; j += 4) {
        ctx.fillStyle = j % 12 === 0 ? "#897d70" : "#b0a597";
        ctx.fillRect(j, 4, 0.42, 74);
      }
      for (let i = 8; i < 74; i += 5) ctx.fillRect(-46, i, 92, 0.24);
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 3; j++) {
          const u = sign * (11 + j * 10);
          ctx.fillStyle = "rgba(63,52,40,.34)";
          ctx.fillRect(u - 3.5, 20.5, 7, 4);
        }
        ctx.fillStyle = "#848c59";
        ctx.fillRect(sign * 38 - 3.8, 17, 7.6, 48);
      }
      ctx.restore();
    }
  }
  ctx.lineCap = "round";
  function stroke([a, b, c, d]: Road, width: number, color: string) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.lineTo(c, d);
    ctx.stroke();
  }
  for (const r of roads)
    stroke(
      r,
      r[4] + (r[4] >= 6 ? 4.4 : 1),
      r[5] === "KG 17 Avenue" && r[0] > 3170 && r[0] < 3670
        ? "#9d9a90"
        : "#ad7351",
    );
  for (const r of roads) if (r[4] >= 6) stroke(r, r[4] + 3.6, "#c5b6a3");
  for (const r of roads) if (r[4] < 3) stroke(r, r[4], "#d6c6af");
  for (const r of roads) if (r[4] >= 3) stroke(r, r[4], "#45484d");
  ctx.lineCap = "butt";
  for (const r of paths) stroke(r, r[4], "#a28b70");
  for (const [a, b, c, d] of walls) {
    for (const width of [0.95, 0.35])
      stroke([a, b, c, d, width, ""], width, "rgba(28,22,15,.24)");
  }
  // Baked contact occlusion around footprint edges.
  for (const [pts] of buildings) {
    ctx.beginPath();
    for (const [px, pz] of pts) ctx.lineTo(px, pz);
    ctx.closePath();
    for (const width of [3, 1.5, 0.65]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = "rgba(37,24,18,.19)";
      ctx.stroke();
    }
  }
  return canvas.transferToImageBitmap();
}
export function surface(
  x: number,
  z: number,
  height: (x: number, z: number) => number,
  bitmap?: ImageBitmap,
) {
  const g = new T.PlaneGeometry(250, 250, 10, 10);
  g.rotateX(-Math.PI / 2);
  g.translate(x + 125, 0, z + 125);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  // Match the NW-SE diagonal used by the physics sampler.
  const indices = [];
  for (let i = 0; i < 110; i++)
    if (i % 11 !== 10) indices.push(i, i + 11, i + 12, i, i + 12, i + 1);
  g.setIndex(indices);
  g.computeVertexNormals();
  const tex = bitmap ? new T.Texture(bitmap) : null;
  if (tex) {
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 16;
    tex.needsUpdate = true;
    for (let i = 0; i < p.count; i++)
      g.attributes.uv.setXY(
        i,
        (p.getX(i) - x + 3) / 256,
        (p.getZ(i) - z + 3) / 256,
      );
  }
  const mesh = new T.Mesh(
    g,
    tex ? finish(tex) : new T.MeshLambertMaterial({ color: 0x73854f }),
  );
  mesh.receiveShadow = true;
  return mesh;
}
