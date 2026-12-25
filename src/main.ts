/// <reference types="vite/client" />
import { skyline } from "./skyline";
import { configureFiltering } from "./materials";

import * as T from "three";
import { world, type MapData } from "./world";
import "./style.css";
const el = (id: string) => document.getElementById(id)!;
async function start() {
  const data: MapData = await (await fetch("/world/map.json")).json();
  const scene = new T.Scene();
  const sky = document.createElement("canvas");
  sky.width = 2;
  sky.height = 512;
  const context = sky.getContext("2d")!;
  const gradient = context.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#61aee2");
  gradient.addColorStop(0.5, "#ffefd5");
  gradient.addColorStop(1, "#c3d7db");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 2, 512);
  scene.background = new T.CanvasTexture(sky);
  scene.background.colorSpace = T.SRGBColorSpace;
  scene.fog = new T.FogExp2(0xb9cbbf, 0.00255);
  const camera = new T.PerspectiveCamera(
    72,
    innerWidth / innerHeight,
    0.025,
    720,
  );
  camera.rotation.order = "YXZ";
  scene.add(camera);
  await skyline(scene, camera);
  const renderer = new T.WebGLRenderer({ antialias: true });
  configureFiltering(renderer);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  document.body.prepend(renderer.domElement);
  const bars = new T.Group();
  function resize() {
    const aspect = innerWidth / innerHeight;
    bars.scale.x = Math.min(1, aspect * 1.06);
    bars.position.y = aspect < 1 ? 0.055 : 0;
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
  const sun = new T.DirectionalLight(0xffe3ba, 2.65);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  const sunOffset = new T.Vector3(58, 65, 32);
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.castShadow = true;
  const size = innerWidth < 720 ? 512 : 1024;
  sun.shadow.mapSize.set(size, size);
  Object.assign(sun.shadow.camera, {
    left: -50,
    right: 50,
    top: 50,
    bottom: -50,
    near: 1,
    far: 200,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.065;
  sun.shadow.bias = -0.0004;
  scene.add(sun.target);
  scene.add(sun, new T.HemisphereLight(0xd9edff, 0xe7b593, 1.52));
  const { height, stream, blocked, status } = world(scene, data, () => {
    renderer.shadowMap.needsUpdate = true;
  });
  let [x, z, yaw] = data.spawn,
    speed = 0,
    distance = 0,
    last = performance.now(),
    next = 0;
  if (import.meta.env.DEV && window.location.search.includes("bench"))
    Object.assign(window, {
      rideTest: {
        visit(a: number, b: number) {
          x = a;
          z = b;
          speed = 0;
          stream(x, z);
        },
        stats: () => ({
          ...status(),
          ...renderer.info.memory,
          calls: renderer.info.render.calls,
          x,
          z,
          distance,
        }),
      },
    });
  let steering = 0,
    lean = 0,
    pitch = 0;
  const keys = new Set<string>();
  function reset() {
    [x, z, yaw] = data.spawn;
    steering = lean = pitch = speed = distance = next = 0;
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
    steering = T.MathUtils.damp(steering, steer, steer ? 9 : 14, dt);
    const turn =
      steering * Math.min(0.78 + 0.18 * speed, 1.7, 12 / Math.max(1, speed));
    yaw += turn * dt;
    lean = T.MathUtils.damp(
      lean,
      0.33 * Math.atan((turn * speed) / 9.81),
      7,
      dt,
    );
    const dx = -Math.sin(yaw),
      dz = -Math.cos(yaw);
    const grade =
      (height(x + dx * 3, z + dz * 3) - height(x - dx * 3, z - dz * 3)) / 6;
    const drive = held("ArrowUp", "KeyW"),
      brake = held("ArrowDown", "KeyS");
    speed = T.MathUtils.clamp(
      speed +
        dt *
          (drive * (2.9 + 1.1 / (1 + speed * 0.25)) -
            brake * 9 -
            0.36 -
            0.024 * speed ** 2 -
            (drive || speed > 0 ? 9.81 * grade : 0)),
      0,
      18,
    );

    // Probe at most 20 cm apart, including on slow frames.
    const n = Math.max(1, Math.ceil((speed * dt) / 0.2)),
      step = (speed * dt) / n;
    for (let i = 0; step && i < n; i++) {
      const nx = x + dx * step,
        nz = z + dz * step;
      if (blocked(nx, nz)) {
        speed = 0;
        break;
      }
      x = nx;
      z = nz;
      distance += step;
    }
    bars.rotation.y = steering * 0.085;
    const bob = 0.014 * Math.min(speed / 4, 1) * Math.sin(distance * 2.1);
    pitch = T.MathUtils.damp(pitch, Math.atan(grade), 7, dt);
    camera.position.set(x, height(x, z) + 1.8 + bob, z);
    camera.rotation.set(pitch - 0.075, yaw, lean);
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
    const sx = Math.round(x / 4) * 4,
      sz = Math.round(z / 4) * 4;
    if (
      sx !== sun.target.position.x ||
      sz !== sun.target.position.z ||
      renderer.shadowMap.needsUpdate
    ) {
      sun.target.position.set(sx, height(x, z), sz);
      sun.position.copy(sun.target.position).add(sunOffset);
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
  });
}
start().catch((e) => {
  el("street").textContent = "World failed to load";
  console.error(e);
});
