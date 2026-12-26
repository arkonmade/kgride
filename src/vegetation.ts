import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Original cutout foliage and forked branches. Per-tile batches share templates.
function random(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function spray() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d")!,
    rand = random(331);
  for (let i = 0; i < 580; i++) {
    const angle = rand() * Math.PI * 2,
      r = rand() ** 0.62 * 116;
    const x = 128 + Math.cos(angle) * r,
      y = 128 + Math.sin(angle) * r;
    const value = Math.floor(120 + rand() * 56 + (256 - y) * 0.29);
    c.fillStyle = "rgb(" + value + "," + value + "," + value + ")";
    c.beginPath();
    c.ellipse(
      x,
      y,
      3 + rand() * 4,
      6 + rand() * 8,
      angle + rand(),
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
const templates = new Map<
  number,
  { wood: T.BufferGeometry; leaves: T.BufferGeometry }
>();
let foliage: T.MeshLambertMaterial;
const bark = new T.MeshStandardMaterial({ color: 0x614632, roughness: 1 });
function model(level: number) {
  const cached = templates.get(level);
  if (cached) return cached;
  const rand = random(873);
  const branches: T.BufferGeometry[] = [],
    cards: T.BufferGeometry[] = [];
  function branch(a: T.Vector3, b: T.Vector3, r: number) {
    const g = new T.CylinderGeometry(
      r * 0.46,
      r,
      a.distanceTo(b),
      level === 2 ? 6 : 4,
      1,
      true,
    );
    const delta = b.clone().sub(a).normalize();
    g.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta),
    );
    g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    branches.push(g);
  }
  branch(new T.Vector3(0, -0.22, 0), new T.Vector3(0.1, 4.8, 0), 0.23);
  const count = level === 2 ? 13 : level ? 8 : 4;
  for (let i = 0; i < count; i++) {
    const a = i * 2.39996,
      r = (1 - i / count) ** 0.55 * 2.35;
    const tip = new T.Vector3(
      Math.cos(a) * r,
      3.55 + (3.1 * i) / count + rand() * 0.55,
      Math.sin(a) * r,
    );
    if (level) branch(new T.Vector3(0.04, tip.y * 0.65, 0), tip, 0.092);
    const width = level === 2 ? 2.35 : level ? 3.25 : 5.2;
    for (let j = 0; j < (level === 2 ? 4 : 2); j++) {
      const g = new T.PlaneGeometry(width, width * 0.92);
      g.rotateX((rand() - 0.5) * 1.65);
      g.rotateY(a + j * 1.06);
      g.translate(
        tip.x + (rand() - 0.5) * 1.3,
        tip.y + (rand() - 0.5) * 1.25,
        tip.z + (rand() - 0.5) * 1.3,
      );
      cards.push(g);
    }
  }
  const pair = {
    wood: mergeGeometries(branches),
    leaves: mergeGeometries(cards),
  };
  templates.set(level, pair);
  return pair;
}
type Point = [number, number];
export function plant(
  group: T.Group,
  points: Point[],
  height: (x: number, z: number) => number,
  level: number,
  shrubs: Point[],
) {
  foliage ??= new T.MeshLambertMaterial({
    map: spray(),
    side: T.DoubleSide,
    alphaTest: 0.46,
    emissive: 0x152008,
  });
  const template = model(level);
  const trunks = new T.InstancedMesh(template.wood, bark, points.length);
  const leaves = new T.InstancedMesh(template.leaves, foliage, points.length);
  for (const mesh of [trunks, leaves]) {
    mesh.userData.sharedPlant = true;
    mesh.castShadow = level > 0;
    mesh.receiveShadow = level > 0;
    group.add(mesh);
  }
  const hedge = new T.InstancedMesh(model(0).leaves, foliage, shrubs.length);
  if (shrubs.length) {
    hedge.userData.sharedPlant = true;
    hedge.receiveShadow = true;
    hedge.castShadow = true;
    group.add(hedge);
  }
  points.concat(shrubs).forEach(([x, z], i) => {
    const rand = random(
      (Math.round(x * 71) ^ Math.imul(Math.round(z * 31), 71731)) >>> 0,
    );
    const shrub = i >= points.length;
    const w = shrub ? 0.19 + rand() * 0.14 : 0.79 + rand() * 0.48,
      h = shrub ? 0.15 + rand() * 0.083 : 0.76 + rand() * 0.72;
    const m = new T.Matrix4()
      .makeRotationY(rand() * 6.28)
      .scale(new T.Vector3(w, h, w))
      .setPosition(x, height(x, z) - (shrub ? 0.58 : 0), z);
    if (!shrub) trunks.setMatrixAt(i, m);
    if (shrub) {
      const j = i - points.length;
      hedge.setMatrixAt(j, m);
      hedge.setColorAt(
        j,
        new T.Color(
          [0xa43f49, 0x56783a, 0x749943, 0x3e722f, 0x789d53][
            Math.abs(Math.floor(x / 7) + Math.floor(z / 4)) % 5
          ],
        ),
      );
      return;
    }
    leaves.setMatrixAt(i, m);
    leaves.setColorAt(
      i,
      new T.Color(
        [0x598840, 0x43865a, 0x9bab4d, 0x295e39, 0x789544][
          Math.floor(rand() * 5)
        ],
      ),
    );
  });
}

// Curved, pinnate palm fronds. Each instance shares a single colored mesh.
let palm: T.BufferGeometry | undefined;
const palmFinish = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
});
function palmGeometry() {
  const xyz: number[] = [],
    rgb: number[] = [];
  function quad(color: number, ...points: T.Vector3[]) {
    const c = new T.Color(color);
    for (const i of [0, 1, 2, 2, 3, 0]) {
      xyz.push(...points[i].toArray());
      rgb.push(c.r, c.g, c.b);
    }
  }
  for (let row = 0; row < 20; row++) {
    const stem = (k: number, j: number) => {
      const angle = (k * Math.PI) / 4,
        r = 0.18 - 0.003 * j;
      return new T.Vector3(
        r * Math.cos(angle) + 0.22 * Math.sin(j * 0.13),
        j * 0.29 - 0.19,
        r * Math.sin(angle),
      );
    };
    for (let i = 0; i < 8; i++)
      quad(
        row % 2 ? 0x91704f : 0x805e42,
        stem(i, row),
        stem(i + 1, row),
        stem(i + 1, row + 1),
        stem(i, row + 1),
      );
  }
  for (let j = 0; j < 17; j++) {
    const a = j * 2.39996;
    const f = (s: number, t: number, drop = 0) =>
      new T.Vector3(
        0.12 + Math.cos(a) * s - Math.sin(a) * t,
        5.57 + s * (0.52 + j * 0.09) - s * s * 0.44 - drop,
        Math.sin(a) * s + Math.cos(a) * t,
      );
    const len = 3.3 - j * 0.085;
    const color = [0x467728, 0x709436, 0x325c22, 0x86a239][j % 4];
    for (let k = 0; k < 17; k++) {
      const s = (len * k) / 17,
        e = s + len / 17;
      quad(color, f(s, -0.034), f(s, 0.034), f(e, 0.034), f(e, -0.034));
      for (const side of [-1, 1]) {
        const w = side * (0.1 + 0.49 * Math.sin((Math.PI * k) / 17));
        quad(
          color,
          f(s, 0),
          f(e, 0),
          f(e + 0.23, w, 0.16),
          f(s + 0.27, w * 0.95, 0.25),
        );
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  return g;
}
export function palms(
  group: T.Group,
  points: Point[],
  height: (x: number, z: number) => number,
) {
  if (!points.length) return;
  palm ??= palmGeometry();
  const mesh = new T.InstancedMesh(palm, palmFinish, points.length);
  mesh.userData.sharedPlant = true;
  mesh.castShadow = true;
  points.forEach(([x, z], i) => {
    const h = 1 + 0.19 * Math.sin(x);
    mesh.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationY(z)
        .scale(new T.Vector3(1, h, 1))
        .setPosition(x, height(x, z), z),
    );
  });
  group.add(mesh);
}
