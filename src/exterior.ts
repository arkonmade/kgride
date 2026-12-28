import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Vehicle, Pose } from "./vehicles";

type P = [number, number, number];
const v = (p: P) => new T.Vector3(...p);
const black = 0x17212b,
  tire = 0x111519,
  metal = 0x9baab0,
  gold = 0xeaa63c,
  cream = 0xfff4d5;
const material = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.56,
  metalness: 0.17,
});
// Batch painted parts by moving joint, with local coordinates in metres.
function batch(parent: T.Group, remote: boolean) {
  const shapes: T.BufferGeometry[] = [];
  function add(shape: T.BufferGeometry, c: number) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.deleteAttribute("uv");
    const n = g.attributes.position.count,
      colors = new Float32Array(n * 3),
      color = new T.Color(c);
    for (let i = 0; i < n; i++) color.toArray(colors, i * 3);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    shapes.push(g);
  }
  function oval(p: P, size: P, c: number, tilt = 0) {
    add(
      new T.SphereGeometry(1, remote ? 10 : 18, remote ? 7 : 12)
        .scale(...size)
        .rotateX(tilt)
        .translate(...p),
      c,
    );
  }
  function rod(a: P, b: P, r: number, c: number, end = r) {
    const dir = v(b).sub(v(a)),
      mid = v(a).lerp(v(b), 0.5);
    add(
      new T.CylinderGeometry(end, r, dir.length(), remote ? 7 : 12)
        .applyQuaternion(
          new T.Quaternion().setFromUnitVectors(
            new T.Vector3(0, 1, 0),
            dir.normalize(),
          ),
        )
        .translate(mid.x, mid.y, mid.z),
      c,
    );
  }
  function ring(p: P, r: number, w: number, c: number) {
    add(
      new T.TorusGeometry(r, w, remote ? 6 : 10, remote ? 28 : 48)
        .rotateY(Math.PI / 2)
        .translate(...p),
      c,
    );
  }
  function finish() {
    const m = new T.Mesh(mergeGeometries(shapes), material);
    m.castShadow = true;
    parent.add(m);
  }
  return { oval, rod, ring, finish, add };
}
function hatchback(remote: boolean) {
  const root = new T.Group(),
    b = batch(root, remote),
    paint = 0x1b8f97,
    trim = 0x142633;
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    l: number,
    c: number,
    tilt = 0,
  ) => b.add(new T.BoxGeometry(w, h, l).rotateX(tilt).translate(x, y, z), c);
  // Body, sills, nose and recessed tail
  box(0, 0.55, 0, 1.62, 0.47, 3.54, paint);
  box(0, 0.805, 0.06, 1.58, 0.13, 3.27, paint);
  box(0, 0.37, 0, 1.63, 0.105, 3.58, trim);
  box(0, 0.56, -1.78, 0.84, 0.19, 0.04, trim);
  box(0, 0.59, 1.79, 0.47, 0.125, 0.025, gold);
  box(0, 1.432, 0.26, 1.39, 0.092, 1.82, paint);
  box(0, 1.396, 1.22, 1.45, 0.055, 0.19, trim);
  for (const side of [-1, 1]) {
    const x = side * 0.68;
    box(side * 0.58, 0.678, -1.78, 0.36, 0.128, 0.045, cream);
    box(side * 0.64, 0.684, 1.78, 0.27, 0.18, 0.045, 0xea3327);
    box(side * 0.814, 0.5, 0, 0.024, 0.048, 2.22, trim);
    for (const z of [-0.1, 0.92])
      box(side * 0.817, 0.78, z, 0.026, 0.029, 0.16, metal);
    for (const [z, Z] of [
      [-1.1, -0.61],
      [0.21, 0.21],
      [1.56, 1.1],
    ]) {
      b.rod([side * 0.76, 0.83, z], [x, 1.425, Z], 0.052, trim);
    }
    box(side * 0.86, 0.955, -0.76, 0.18, 0.105, 0.12, paint);
    box(side * 0.775, 0.875, 0.18, 0.04, 0.05, 2.78, trim);
    box(side * 0.35, 1.01, 0.34, 0.51, 0.44, 0.12, black);
    box(side * 0.35, 1.25, 0.36, 0.28, 0.18, 0.13, black);
  }
  // Raked backlight, seals, rear wiper, brake strip and reflectors.
  box(0, 1.131, 1.333, 1.368, 0.68, 0.035, 0x294454, -0.68);
  box(0, 1.393, 1.231, 0.65, 0.026, 0.093, 0xef3227);
  box(0, 0.835, 1.615, 1.53, 0.077, 0.17, trim);
  box(0, 0.795, 1.716, 0.79, 0.039, 0.101, metal);
  b.rod([0.21, 0.92, 1.55], [-0.35, 1.034, 1.459], 0.018, black);
  box(0, 0.481, 1.79, 1.51, 0.044, 0.037, metal);
  for (const side of [-1, 1]) {
    box(side * 0.57, 0.718, 1.806, 0.245, 0.025, 0.012, cream);
    box(side * 0.62, 0.369, 1.8, 0.187, 0.039, 0.018, 0xe13a27);
    b.rod(
      [side * 0.732, 0.873, 1.58],
      [side * 0.673, 1.399, 1.136],
      0.05,
      paint,
    );
  }
  // Driver and steering column
  b.oval([-0.34, 1.01, 0.1], [0.225, 0.255, 0.155], 0xf69b39);
  b.oval([-0.34, 1.264, 0.061], [0.111, 0.13, 0.108], 0x804831);
  b.oval([-0.34, 1.34, 0.072], [0.115, 0.071, 0.117], black);
  for (const side of [-1, 1])
    b.rod(
      [-0.34 + side * 0.17, 1.11, 0.04],
      [-0.34 + side * 0.108, 0.99, -0.33],
      0.05,
      0x804831,
    );
  box(0, 0.904, -0.75, 1.49, 0.11, 0.43, trim);
  b.finish();
  const wheels: { joint: T.Group; wheel: T.Group; front: boolean }[] = [];
  for (const side of [-1, 1])
    for (const z of [-1.15, 1.15]) {
      const joint = new T.Group(),
        wheel = new T.Group(),
        w = batch(wheel, remote);
      joint.position.set(0.751 * side, 0.309, z);
      root.add(joint);
      joint.add(wheel);
      w.rod([-0.108, 0, 0], [0.108, 0, 0], 0.31, tire);
      w.rod([0.108 * side, 0, 0], [0.114 * side, 0, 0], 0.207, metal);
      for (let i = 0; i < 5; i++) {
        const t = i * Math.PI * 0.4;
        w.rod(
          [0.117 * side, 0, 0],
          [0.117 * side, 0.17 * Math.sin(t), 0.17 * Math.cos(t)],
          0.023,
          trim,
        );
      }
      w.finish();
      wheels.push({ joint, wheel, front: z < 0 });
    }
  return {
    root,
    pose(p: Pose) {
      root.position.set(p.x, p.y, p.z);
      root.rotation.set(p.pitch, p.yaw, p.lean, "YXZ");
      for (const { joint, wheel, front } of wheels) {
        if (front) joint.rotation.y = p.steering * 0.45;
        wheel.rotation.x = -p.distance / 0.31;
      }
    },
  };
}
export function exterior(d: Vehicle, remote = false) {
  if (d.id === "car") return hatchback(remote);
  const motor = d.id === "moto",
    paint = motor ? 0xf04726 : 0x19cab1,
    jacket = motor ? 0x28466b : 0xffb224;
  const root = new T.Group(),
    body = new T.Group(),
    fork = new T.Group(),
    wheels: T.Group[] = [];
  root.add(body);
  body.add(fork);
  const { oval, rod, ring, finish } = batch(body, remote);
  const r = d.radius,
    l = d.axle / 2,
    w = motor ? 0.072 : 0.024,
    seat: P = [...d.seat];
  fork.position.z = -l;
  const front = batch(fork, remote);
  for (const s of [-1, 1]) {
    const wheel = new T.Group(),
      b = batch(wheel, remote);
    wheels.push(wheel);
    (s < 0 ? fork : body).add(wheel);
    wheel.position.set(0, r, s < 0 ? 0 : l);
    b.ring([0, 0, 0], r - w, w, tire);
    for (const side of [-1, 1]) {
      b.ring(
        [side * w * 0.94, 0, 0],
        r - w * 1.31,
        0.0037,
        motor ? gold : cream,
      );
      b.oval([side * w, 0.72 * r, 0], [0.007, 0.027, 0.011], gold);
    }
    b.ring([0, 0, 0], r - 2 * w, motor ? 0.028 : 0.012, motor ? black : metal);
    b.rod([-w - 0.025, 0, 0], [w + 0.025, 0, 0], motor ? 0.055 : 0.027, metal);
    const count = motor ? 6 : 22;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count;
      b.rod(
        [i % 2 ? w : -w, 0, 0],
        [0, (r - 2 * w) * Math.cos(a), (r - 2 * w) * Math.sin(a)],
        motor ? 0.021 : 0.0028,
        motor ? black : metal,
      );
    }
    if (motor) {
      b.ring([0.07, 0, 0], 0.114, 0.018, metal);
      for (const x of [-0.007, 0.007]) b.ring([x, 0, 0], 0.193, 0.006, gold);
    }
    b.finish();
    const x = s * (w + 0.027);
    front.rod(
      [x, r, 0],
      [x, 1, 0.18],
      motor ? 0.029 : 0.014,
      motor ? gold : paint,
    );
    front.rod([x, r, 0], [x, 0.58, 0.067], motor ? 0.033 : 0.016, black);
    rod([x, r, l], [x, 0.32, 0], motor ? 0.035 : 0.015, paint);
    rod([x, r, l], [x, seat[1] - 0.06, 0.15], motor ? 0.024 : 0.014, paint);
    if (motor) {
      rod([s * 0.145, 0.35, 0.05], [s * 0.15, 0.51, 0.71], 0.056, metal, 0.075);
      rod([s * 0.15, 0.51, 0.71], [s * 0.15, 0.519, 0.745], 0.048, tire);
      oval([s * 0.14, 0.8, 0.55], [0.042, 0.032, 0.041], gold);
      front.rod([s * 0.21, 1.03, 0.18], [s * 0.31, 1.21, 0.14], 0.009, black);
      front.oval([s * 0.31, 1.21, 0.14], [0.077, 0.048, 0.024], metal);
    }
  }
  const head: P = [0, 0.9, -l + 0.16],
    hub: P = [0, 0.32, 0];
  rod(hub, head, motor ? 0.045 : 0.023, paint);
  rod(hub, seat, 0.023, paint);
  rod([0, seat[1] - 0.12, 0.13], head, 0.022, paint);
  oval(seat, [motor ? 0.165 : 0.092, 0.055, motor ? 0.38 : 0.155], black);
  front.rod([-0.34, 1.03, 0.18], [0.34, 1.03, 0.18], 0.017, metal);
  for (const s of [-1, 1])
    front.rod([s * 0.235, 1.03, 0.18], [s * 0.36, 1.03, 0.18], 0.024, black);
  if (motor) {
    oval([0, 0.88, -0.18], [0.205, 0.19, 0.325], paint, 0.18);
    oval([0, 0.996, -0.18], [0.09, 0.085, 0.22], cream, 0.18);
    oval([0, 0.754, 0.35], [0.183, 0.102, 0.34], paint, -0.15);
    oval([0, 0.47, 0], [0.176, 0.18, 0.23], black);
    for (let j = 0; j < 6; j++)
      oval([0, 0.46 + j * 0.034, -0.09], [0.162, 0.015, 0.16], metal);
    rod([-0.19, 0.43, 0], [0.19, 0.43, 0], 0.105, metal);
    front.oval([0, 0.883, 0.047], [0.162, 0.176, 0.122], black);
    front.oval([0, 0.88, -0.042], [0.125, 0.115, 0.055], cream);
    front.add(
      new T.TorusGeometry(0.415, 0.046, 10, 36, 1.9)
        .rotateZ(0.62)
        .rotateY(Math.PI / 2)
        .translate(0, r, 0),
      paint,
    );
  } else {
    ring([0.055, 0.32, 0], 0.096, 0.009, black);
    for (const h of [-1, 1])
      rod([0.055, 0.32 + h * 0.092, 0], [0.055, r + h * 0.04, l], 0.005, black);
    oval([0, 0.55, -0.063], [0.04, 0.118, 0.04], cream, -0.23);
  }
  oval(
    [0, seat[1] - 0.059, motor ? 0.676 : 0.269],
    [motor ? 0.104 : 0.042, 0.032, 0.033],
    0xff2635,
  );
  // Seated figure, contrasting shoulder panels, waist, helmet shell and visor
  const y = seat[1],
    z = motor ? -0.063 : -0.127;
  oval([0, y + 0.11, 0.15], [0.164, 0.133, 0.17], black);
  oval([0, y + 0.34, 0.05], [0.19, 0.32, 0.136], jacket, -0.46);
  oval([0, y + 0.525, z], [0.23, 0.113, 0.135], jacket);
  for (const stripe of [0, 0.052])
    oval(
      [0, y + 0.4 + stripe, 0.178 - stripe * 0.45],
      [0.139, 0.015, 0.028],
      cream,
    );
  oval([0, y + 0.29, 0.19], [0.123, 0.085, 0.035], motor ? black : 0x764433);
  rod([0, y + 0.54, z], [0, y + 0.68, z - 0.035], 0.078, 0x673e32);
  oval([0, y + 0.723, z - 0.04], [0.119, 0.145, 0.129], 0x673e32);
  oval([0, y + 0.777, z - 0.029], [0.144, motor ? 0.168 : 0.115, 0.166], cream);
  oval([0, y + 0.8, z - 0.03], [0.042, motor ? 0.151 : 0.103, 0.17], paint);
  oval([0, y + 0.746, z - 0.113], [0.142, 0.073, 0.111], 0x142937);
  if (motor) oval([0, y + 0.654, z - 0.095], [0.136, 0.064, 0.122], black);
  const arms: ((angle: number) => void)[] = [];
  const legs: ((angle: number) => void)[] = [];
  for (const s of [-1, 1]) {
    const elbow: P = [s * 0.274, y + 0.29, -0.15],
      hand: P = [s * 0.29, 1.03, 0.18 - l];
    rod([s * 0.166, y + 0.52, z], elbow, 0.072, jacket, 0.058);
    oval(elbow, [0.06, 0.065, 0.06], jacket);
    const forearm = limb(0.057, motor ? black : 0x764433);
    front.oval([hand[0], hand[1], 0.18], [0.052, 0.052, 0.068], black);
    arms.push((a) =>
      forearm(elbow, [
        hand[0] * Math.cos(a) + 0.18 * Math.sin(a),
        hand[1],
        0.18 * Math.cos(a) - hand[0] * Math.sin(a) - l,
      ]),
    );
    const x = s * (motor ? 0.212 : 0.112),
      hip: P = [x, y + 0.093, 0.12];
    function limb(radius: number, c: number) {
      const g = new T.Group(),
        b = batch(g, remote);
      body.add(g);
      b.rod([0, 0, 0], [0, 1, 0], radius, c, radius * 0.77);
      b.finish();
      return (a: P, end: P) => {
        const delta = v(end).sub(v(a));
        g.position.set(...a);
        g.scale.y = delta.length();
        g.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          delta.normalize(),
        );
      };
    }
    const thigh = limb(0.087, black),
      shin = limb(0.063, motor ? 0x293547 : 0x774635);
    const foot = new T.Group(),
      shoe = batch(foot, remote);
    body.add(foot);
    shoe.oval([0, 0, -0.047], [0.061, 0.058, 0.133], black);
    shoe.oval([0, -0.043, -0.047], [0.062, 0.018, 0.134], cream);
    shoe.rod([0, -0.07, -0.04], [-x * 0.68, -0.07, -0.04], 0.014, metal);
    const crank = limb(0.012, metal);
    shoe.finish();
    legs.push((angle) => {
      const ankle: P = [
        x,
        motor ? 0.334 : 0.39 + s * 0.136 * Math.cos(angle),
        motor ? 0.06 : 0.04 - s * 0.136 * Math.sin(angle),
      ];
      const mid = v(hip).lerp(v(ankle), 0.5),
        delta = v(ankle).sub(v(hip));
      const knee = v([0, -delta.z, delta.y])
        .normalize()
        .multiplyScalar(
          Math.sqrt(Math.max(0.006, 0.421 ** 2 - delta.lengthSq() / 4)),
        )
        .add(mid)
        .toArray() as P;
      thigh(hip, knee);
      shin(knee, ankle);
      foot.position.set(...ankle);
      crank([x * 0.32, 0.32, 0], [x * 0.32, ankle[1] - 0.07, ankle[2] - 0.04]);
    });
  }
  finish();
  front.finish();
  function pose(p: Pose) {
    root.position.set(p.x, p.y, p.z);
    root.rotation.set(p.pitch, p.yaw, 0, "YXZ");
    body.rotation.z = p.lean;
    fork.rotation.y = p.steering * d.lock;
    for (const arm of arms) arm(fork.rotation.y);
    for (const wheel of wheels) wheel.rotation.x = -p.distance / r;
    for (const leg of legs) leg(p.distance * d.cadence);
  }
  pose({
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    lean: 0,
    steering: 0,
    distance: 0,
  });
  return { root, pose };
}
