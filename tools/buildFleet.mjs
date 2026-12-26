// Original metre-scale lofts and rig. Run node tools/buildFleet.mjs from root.
import * as T from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { writeFileSync } from "node:fs";
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const scene = new T.Scene();
const V = (...p) => new T.Vector3(...p);
const paint = 0xf3f3ef,
  glass = 0x456475,
  black = 0x181b20,
  alloy = 0xbac1c0,
  red = 0xce3023;
let pos = [],
  rgb = [],
  indexes = [],
  joint = [],
  weight = [],
  bone = 0;
const mat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.39,
  metalness: 0.17,
  side: T.DoubleSide,
});
function vertex(p, color) {
  pos.push(...p);
  rgb.push(...new T.Color(color).toArray());
  joint.push(bone, 0, 0, 0);
  weight.push(1, 0, 0, 0);
}
function add(g, color) {
  const start = pos.length / 3;
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i++)
    vertex([v.getX(i), v.getY(i), v.getZ(i)], color);
  for (const j of g.index.array) indexes.push(start + j);
  g.dispose();
}
function loft(rows, color, power = 1, n = 12) {
  const start = pos.length / 3;
  const f = (t) => Math.sign(t) * Math.pow(Math.abs(t), power);
  rows.forEach(([y, w, d, z = 0, x = 0], i) => {
    for (let j = 0; j < n; j++) {
      const a = (j * Math.PI * 2) / n;
      vertex([x + w * f(Math.cos(a)), y, z + d * f(Math.sin(a))], color);
      const u = start + i * n + j,
        v = start + i * n + ((j + 1) % n);
      if (i) indexes.push(u - n, u, v, v, v - n, u - n);
    }
  });
  for (let j = 1; j < n - 1; j++) {
    const t = start + (rows.length - 1) * n;
    indexes.push(start, start + j, start + j + 1, t, t + j + 1, t + j);
  }
}
function egg(x, y, z, w, h, d, color) {
  add(new T.SphereGeometry(1, 12, 8).scale(w, h, d).translate(x, y, z), color);
}
function line(a, b, r, color, r2 = r, n = 8) {
  const u = V(...a),
    v = V(...b);
  const g = new T.CylinderGeometry(r2, r, u.distanceTo(v), n);
  g.applyQuaternion(
    new T.Quaternion().setFromUnitVectors(
      V(0, 1, 0),
      v.clone().sub(u).normalize(),
    ),
  );
  g.translate(...u.lerp(v, 0.5).toArray());
  add(g, color);
}
function finish(name, bones) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute(
    "color",
    new T.Uint8BufferAttribute(
      rgb.map((v) => Math.round(v * 255)),
      3,
      true,
    ),
  );
  g.setIndex(indexes);
  g.computeVertexNormals();
  let m;
  if (bones) {
    g.setAttribute("skinIndex", new T.Uint16BufferAttribute(joint, 4));
    g.setAttribute("skinWeight", new T.Float32BufferAttribute(weight, 4));
    m = new T.SkinnedMesh(g, mat);
    m.add(bones[0]);
    m.bind(new T.Skeleton(bones));
  } else m = new T.Mesh(g, mat);
  m.name = name;
  scene.add(m);
  console.log(name, indexes.length / 3);
  pos = [];
  rgb = [];
  indexes = [];
  joint = [];
  weight = [];
  bone = 0;
}
function wheel(x, y, z, r, w, bike = false) {
  add(
    new T.TorusGeometry(r * 0.77, r * 0.23, 8, 24)
      .rotateY(Math.PI / 2)
      .scale(w / (r * 0.46), 1, 1)
      .translate(x, y, z),
    black,
  );
  line(
    [x - w * 0.43, y, z],
    [x + w * 0.43, y, z],
    r * 0.58,
    bike ? 0x454448 : 0x333638,
    r * 0.58,
    20,
  );
  for (const s of bike ? [-1, 1] : [Math.sign(x)]) {
    const X = x + s * w * 0.47;
    line([x, y, z], [X, y, z], r * 0.19, alloy);
    for (let k = 0; k < (bike ? 12 : 6); k++) {
      const a = (k * Math.PI * 2) / (bike ? 12 : 6);
      line(
        [X, y, z],
        [X, y + Math.cos(a) * r * 0.56, z + Math.sin(a) * r * 0.56],
        bike ? 0.005 : 0.021,
        alloy,
        0.014,
        5,
      );
    }
  }
}
for (const [name, w, l, h] of [
  ["saloon", 0.875, 2.05, 1.45],
  ["utility", 0.875, 2.05, 1.71],
  ["shuttle", 0.965, 2.7, 2.35],
  ["coach", 1.125, 4.3, 3.05],
]) {
  const bus = h > 2,
    sedan = h < 1.5,
    coach = h > 3;
  const belt = bus ? 1.23 : sedan ? 0.86 : 1.04;
  const tail = bus ? l - 0.14 : sedan ? 1.13 : 1.63;
  const nose = bus ? l - (coach ? 0.14 : 0.42) : 0.82;
  const d = (nose + tail) / 2,
    z = (nose - tail) / 2;
  const r = bus ? 0.39 : 0.32;
  const body = bus ? 0xe8e7dd : paint;
  const p = bus ? 0.14 : 0.29;
  loft(
    [
      [0.18, w * 0.86, l * 0.95],
      [0.29, w * 0.98, l],
      [belt * 0.8, w, l],
      [belt, w * 0.98, l - 0.11],
      [belt + 0.045, w * 0.95, bus ? l - 0.13 : l - 0.35],
    ],
    body,
    p,
    36,
  );
  loft(
    [
      [0.205, w * 0.94, l * 0.98],
      [0.27, w * 1.005, l + 0.013],
      [0.34, w, l],
    ],
    black,
    p,
    36,
  );
  loft(
    [
      [belt, w * 0.96, l - (bus ? 0.1 : 0.52), bus ? 0 : -0.18],
      [h - 0.13, bus ? w * 0.95 : w * 0.79, d, z],
      [h - 0.056, w * 0.76, d * 0.9, z],
    ],
    glass,
    p,
    36,
  );
  loft(
    [
      [h - 0.142, bus ? w * 0.955 : w * 0.8, d + 0.03, z],
      [h - 0.034, bus ? w * 0.915 : w * 0.755, d * 0.96, z],
      [h, w * 0.58, d * 0.8, z],
    ],
    body,
    p,
    36,
  );
  if (bus)
    loft(
      [
        [0.73, w * 1.001, l + 0.012],
        [0.94, w * 1.002, l + 0.015],
      ],
      coach ? 0x226f88 : 0x2978bc,
      p,
      36,
    );
  for (const s of [-1, 1]) {
    for (const f of [-1, 1]) {
      const Z = l * (f > 0 ? 0.63 : -0.65);
      wheel((w - 0.071) * s, r, Z, r, 0.227);
      const y = bus ? 0.54 : 0.61;
      egg(
        w * 0.64 * s,
        y,
        f * (l - 0.047),
        w * 0.253,
        0.081,
        0.086,
        f === 1 ? 0xf7f3d4 : red,
      );
      egg(
        w * 0.79 * s,
        y - 0.073,
        f * (l - 0.047),
        0.069,
        0.031,
        0.066,
        0xf49729,
      );
    }
    const ax = w * 0.95 * s,
      bx = w * (bus ? 0.95 : 0.78) * s;
    const count = coach ? 8 : bus ? 5 : 2;
    for (let k = 0; k <= count; k++) {
      const t = k / count;
      const Z = -tail + 2 * d * t;
      const bottom = bus
        ? Z
        : Z + (k === count ? 0.5 : k === 0 ? (sedan ? -0.37 : -0.1) : 0);
      line(
        [ax * (k === 0 || k === count ? 0.89 : 1), belt, bottom],
        [
          bx * (k === 0 || k === count ? 0.88 : 1),
          h - 0.11,
          z + (Z - z) * (k === 0 || k === count ? 0.915 : 1),
        ],
        k === 0 || k === count ? 0.051 : 0.038,
        k === 0 || k === count ? body : black,
      );
      if (k < count) {
        line(
          [s * w * 1.002, belt - 0.02, Z],
          [s * w * 1.002, 0.33, Z],
          0.008,
          0x505052,
        );
        line(
          [s * w * 1.012, belt - 0.09, Z + 0.08],
          [s * w * 1.012, belt - 0.09, Z + 0.245],
          0.021,
          alloy,
        );
      }
    }
    line([ax, belt, nose], [s * (w + 0.08), belt + 0.18, nose], 0.035, black);
    egg(s * (w + 0.088), belt + 0.18, nose, 0.106, 0.071, 0.085, black);
    if (!sedan && !bus)
      line([s * 0.61, h - 0.02, -1.31], [s * 0.61, h, 0.51], 0.031, alloy);
  }
  for (const f of [-1, 1]) {
    if (f > 0)
      for (let j = 0; j < 6; j++)
        line(
          [-0.36, 0.415 + j * 0.04, l],
          [0.36, 0.415 + j * 0.04, l],
          0.022,
          j % 2 ? black : 0x545757,
        );
    loft(
      [
        [0.31, 0.245, 0.016, f * (l + 0.02)],
        [0.435, 0.245, 0.016, f * (l + 0.02)],
      ],
      f > 0 ? 0xe8e8dc : 0xe3ac3c,
      0.18,
    );
  }
  finish(name);
}
const skin = 0x6b4030,
  jeans = 0x243343;
for (const count of [1, 2]) {
  for (const z of [-0.66, 0.66]) wheel(0, 0.31, z, 0.31, 0.113, true);
  for (const s of [-1, 1]) {
    line([0.083 * s, 0.31, 0.66], [0.083 * s, 1, 0.38], 0.036, alloy);
    line([0.085 * s, 0.31, -0.66], [0.085 * s, 0.62, 0.1], 0.041, black);
    line([0.09 * s, 0.31, -0.66], [0.09 * s, 0.76, -0.4], 0.024, alloy);
    line([0, 1, 0.38], [s * 0.32, 1.03, 0.38], 0.023, black);
    line([s * 0.25, 1, 0.38], [s * 0.32, 1.26, 0.44], 0.009, alloy);
    egg(0.32 * s, 1.26, 0.44, 0.069, 0.039, 0.019, black);
  }
  egg(0, 0.66, 0.17, 0.184, 0.175, 0.323, red);
  egg(0, 0.74, -0.295, 0.18, 0.081, 0.485, black);
  egg(0, 0.47, 0.04, 0.165, 0.19, 0.21, 0x343738);
  line([0.16, 0.315, -0.67], [0.16, 0.32, 0.16], 0.058, alloy);
  egg(0, 0.9, 0.55, 0.15, 0.136, 0.126, black);
  egg(0, 0.91, 0.623, 0.128, 0.112, 0.074, 0xffefa4);
  egg(0, 0.74, -0.76, 0.095, 0.05, 0.043, red);
  for (let j = 0; j < count; j++) {
    const z = -0.1 - j * 0.42,
      cloth = j ? 0x567992 : 0xdc9926;
    loft(
      [
        [0.77, 0.155, 0.123, z],
        [0.93, 0.165, 0.122, z],
        [1.24, 0.207, 0.129, z + 0.047],
        [1.32, 0.15, 0.105, z + 0.059],
      ],
      cloth,
    );
    if (!j)
      loft(
        [
          [1.09, 0.197, 0.135, z + 0.027],
          [1.15, 0.206, 0.14, z + 0.038],
        ],
        0xfaf4b3,
      );
    egg(0, 1.47, z + 0.08, 0.171, 0.185, 0.183, red);
    egg(0, 1.47, z + 0.156, 0.165, 0.105, 0.149, glass);
    for (const s of [-1, 1]) {
      const knee = [s * 0.21, 0.71, z + 0.332];
      line([s * 0.11, 0.83, z], knee, 0.093, jeans, 0.072);
      line(knee, [s * 0.21, 0.36, z + 0.205], 0.077, jeans, 0.047);
      egg(s * 0.21, 0.342, z + 0.242, 0.064, 0.055, 0.143, black);
      const elbow = [s * 0.242, 1.025, z + 0.172];
      line([s * 0.16, 1.24, z + 0.035], elbow, 0.072, cloth, 0.052);
      line(elbow, [s * 0.27, 1.034, z + 0.48], 0.052, skin, 0.036);
    }
  }
  finish(count === 1 ? "moto" : "tandem");
}
for (const variant of [0, 1, 2]) {
  const bones = [];
  function attach(name, x, y, z, parent = 0) {
    const b = new T.Bone();
    b.name = name + variant;
    b.position.set(x, y, z);
    if (bones.length) bones[parent].add(b);
    bone = bones.length;
    bones.push(b);
    return bone;
  }
  const shirt = [0x3c7892, 0xc15c40, 0xede0bd][variant],
    pants = [jeans, 0x482d4c, 0x726550][variant];
  const tone = [0x673a27, 0x884c35, 0x532f25][variant];
  attach("hips", 0, 0.9, 0);
  loft(
    [
      [0.8, 0.13, 0.082],
      [0.88, 0.171, 0.108],
      [0.99, 0.154, 0.103],
    ],
    pants,
  );
  const chest = attach("spine", 0, 0.095, 0);
  loft(
    [
      [0.923, 0.175, 0.126],
      [1, 0.166, 0.115],
      [1.12, variant === 1 ? 0.137 : 0.164, 0.103],
      [1.29, 0.185, 0.128, 0.016],
      [1.368, 0.203, 0.108],
      [1.41, 0.146, 0.084],
      [1.43, 0.076, 0.071],
    ],
    shirt,
    1,
    18,
  );
  if (variant === 1)
    loft(
      [
        [0.61, 0.225, 0.15],
        [0.85, 0.187, 0.142],
        [0.963, 0.163, 0.116],
      ],
      pants,
    );
  if (variant === 2) {
    egg(0, 1.17, -0.155, 0.172, 0.244, 0.086, 0x4a372d);
    for (const s of [-1, 1])
      line(
        [s * 0.131, 1.37, -0.084],
        [s * 0.124, 1.13, 0.115],
        0.025,
        0x513e34,
      );
  }
  line([0, 1.39, 0], [0, 1.52, 0.013], 0.069, tone, 0.057);
  attach("head", 0, 0.454, 0.014, chest);
  loft(
    [
      [1.45, 0.049, 0.055, 0.042],
      [1.487, 0.077, 0.084, 0.025],
      [1.559, 0.092, 0.099, 0.014],
      [1.637, 0.094, 0.111],
      [1.691, 0.077, 0.083],
      [1.712, 0.044, 0.06],
    ],
    tone,
    1,
    16,
  );
  egg(0, 1.66, -0.015, 0.102, 0.071, 0.112, 0x211c1b);
  if (variant === 1) egg(0, 1.688, -0.104, 0.097, 0.095, 0.091, 0x211b1b);
  egg(0, 1.554, 0.108, 0.018, 0.028, 0.022, tone);
  for (const s of [-1, 1]) {
    egg(0.091 * s, 1.555, 0.008, 0.015, 0.026, 0.019, tone);
    egg(0.038 * s, 1.581, 0.104, 0.012, 0.005, 0.006, 0x221919);
  }
  for (const s of [-1, 1]) {
    const x = s * 0.095;
    const hip = attach("thigh" + s, x, -0.035, 0);
    loft(
      [
        [0.44, 0.058, 0.062, 0.017, x],
        [0.525, 0.069, 0.074, 0.016, x],
        [0.711, 0.082, 0.09, 0, x],
        [0.88, 0.081, 0.099, -0.006, x],
      ],
      pants,
    );
    const knee = attach("knee" + s, 0, -0.406, 0.012, hip);
    loft(
      [
        [0.109, 0.048, 0.051, -0.008, x],
        [0.237, 0.05, 0.053, -0.004, x],
        [0.354, 0.065, 0.071, -0.009, x],
        [0.471, 0.06, 0.064, 0.013, x],
      ],
      pants,
    );
    attach("ankle" + s, 0, -0.359, -0.012, knee);
    loft(
      [
        [0.015, 0.063, 0.141, 0.049, x],
        [0.064, 0.067, 0.142, 0.049, x],
        [0.105, 0.058, 0.078, 0, x],
        [0.15, 0.051, 0.054, 0, x],
      ],
      black,
      0.72,
    );
    loft(
      [
        [0.008, 0.064, 0.142, 0.049, x],
        [0.027, 0.066, 0.142, 0.049, x],
      ],
      0xbcb7a9,
      0.72,
    );
    const arm = attach("arm" + s, s * 0.185, 0.35, 0, chest);
    egg(s * 0.189, 1.318, 0, 0.073, 0.071, 0.082, shirt);
    line([s * 0.191, 1.329, 0], [s * 0.23, 1.06, 0], 0.063, tone, 0.042);
    line([s * 0.19, 1.323, 0], [s * 0.22, 1.18, 0], 0.074, shirt, 0.069);
    attach("elbow" + s, s * 0.044, -0.278, 0, arm);
    line([s * 0.23, 1.077, 0], [s * 0.242, 0.838, 0.04], 0.046, tone, 0.028);
    egg(s * 0.242, 0.789, 0.06, 0.034, 0.075, 0.04, tone);
  }
  finish("walker" + variant, bones);
}
globalThis.FileReader.prototype.readAsDataURL = async function (blob) {
  this.result =
    "data:" +
    blob.type +
    ";base64," +
    Buffer.from(await blob.arrayBuffer()).toString("base64");
  this.onloadend();
};
const raw = await new GLTFExporter().parseAsync(scene, { binary: true });
writeFileSync("src/activity/precinct.glb", new Uint8Array(raw));
