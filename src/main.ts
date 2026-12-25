import * as T from "three";
import { world, type MapData } from "./world";
import "./style.css";
const el = (id: string) => document.getElementById(id)!;
async function start() {
  const data: MapData = await (await fetch("/world/map.json")).json();
  const scene = new T.Scene();
  scene.background = new T.Color(0xbfe3f6);
  scene.fog = new T.FogExp2(0xd2e5e9, 0.0038);
  const camera = new T.PerspectiveCamera(
    72,
    innerWidth / innerHeight,
    0.025,
    1100,
  );
  camera.rotation.order = "YXZ";
  scene.add(camera);
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  document.body.prepend(renderer.domElement);
  const bars = new T.Group();
  function resize() {
    bars.visible = innerWidth / innerHeight > 1.25;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  resize();
  addEventListener("resize", resize);

  camera.add(bars);
  function tube(points: number[][], radius: number, color: number) {
    const curve = new T.CatmullRomCurve3(
      points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    );
    bars.add(
      new T.Mesh(
        new T.TubeGeometry(curve, 20, radius, 10),
        new T.MeshStandardMaterial({ color }),
      ),
    );
  }
  for (const side of [-1, 1]) {
    tube(
      [
        [0, -0.365, -0.57],
        [side * 0.14, -0.36, -0.57],
        [side * 0.22, -0.324, -0.55],
        [side * 0.34, -0.315, -0.52],
      ],
      0.015,
      0x232932,
    );
    tube(
      [
        [side * 0.24, -0.322, -0.545],
        [side * 0.34, -0.315, -0.52],
      ],
      0.022,
      0x15191e,
    );
    tube(
      [
        [side * 0.21, -0.33, -0.56],
        [side * 0.17, -0.29, -0.66],
        [0, -0.42, -0.68],
      ],
      0.004,
      0x1a2024,
    );
  }
  tube(
    [
      [0, -0.365, -0.57],
      [0, -0.42, -0.42],
    ],
    0.023,
    0x98cc36,
  );
  const sun = new T.DirectionalLight(0xffe4bf, 2.25);
  sun.position.set(40, 65, 35);
  scene.add(sun, new T.HemisphereLight(0xffffff, 0xffd8be, 1.65));
  const { height, stream, blocked } = world(scene, data);
  let [x, z, yaw] = data.spawn,
    speed = 0,
    distance = 0,
    last = performance.now(),
    next = 0;
  const keys = new Set<string>();
  function reset() {
    [x, z, yaw] = data.spawn;
    speed = distance = next = 0;
    keys.clear();
  }
  el("reset").onclick = reset;
  addEventListener("keydown", (e) => {
    if (e.code === "KeyR") reset();
    if (e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => {
    const key = b.dataset.key!;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(key);
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        () => {
          keys.delete(key);
        };
  });
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  function location() {
    let best = Infinity,
      street = "Kimihurura";
    for (const [a, b, c, d, , name] of data.roads) {
      if (!name) continue;
      const u = c - a,
        v = d - b,
        t = T.MathUtils.clamp(
          ((x - a) * u + (z - b) * v) / (u * u + v * v),
          0,
          1,
        );
      const dist = Math.hypot(x - a - u * t, z - b - v * t);
      if (dist < best && dist < 24) {
        best = dist;
        street = name;
      }
    }
    el("street").textContent = street;
    let nearest = 150,
      label = "";
    for (const [a, b, name] of data.places) {
      const d = Math.hypot(a - x, b - z);
      if (d < nearest) {
        nearest = d;
        label = name + " · " + Math.round(d) + " m";
      }
    }
    el("place").textContent = label;
  }
  renderer.setAnimationLoop((now) => {
    const dt = Math.max(0, Math.min(0.08, (now - last) / 1000));
    last = now;
    stream(x, z);
    const steer = held("ArrowLeft", "KeyA") - held("ArrowRight", "KeyD");
    yaw += steer * dt * Math.min(1.7, 0.75 + 0.19 * speed);
    const dx = -Math.sin(yaw),
      dz = -Math.cos(yaw);
    const grade =
      (height(x + dx * 3, z + dz * 3) - height(x - dx * 3, z - dz * 3)) / 6;
    const drive = held("ArrowUp", "KeyW"),
      brake = held("ArrowDown", "KeyS");
    speed = T.MathUtils.clamp(
      speed +
        dt *
          (drive * 3.8 -
            brake * 9 -
            0.36 -
            0.024 * speed ** 2 -
            (drive || speed > 0 ? 9.81 * grade : 0)),
      0,
      18,
    );
    const step = speed * dt,
      nx = x + dx * step,
      nz = z + dz * step;
    if (step && blocked(nx, nz)) speed = 0;
    else {
      x = nx;
      z = nz;
      distance += step;
    }
    bars.rotation.y = steer * 0.08;
    camera.position.set(x, height(x, z) + 1.8, z);
    camera.rotation.set(
      Math.atan(grade) - 0.075,
      yaw,
      steer * 0.018 * Math.min(speed, 5),
    );
    el("hud").dataset.heading = String(
      Math.round(T.MathUtils.euclideanModulo((-yaw * 180) / Math.PI, 360)),
    );
    el("speed").textContent = Math.round(speed * 3.6).toString();
    el("stats").textContent =
      Math.round(distance) +
      " m   /   " +
      Math.round(height(x, z)) +
      " m ASL   /   " +
      Math.round(100 * grade) +
      "%";
    if (now >= next) {
      location();
      next = now + 300;
    }
    renderer.render(scene, camera);
  });
}
start().catch((e) => {
  el("street").textContent = "World failed to load";
  console.error(e);
});
