/// <reference types="vite/client" />
import { profilePanel } from "./profile";
import { roadFeedback } from "./roadFeedback";
import { city } from "./city";
import { activity } from "./activity";
import { sound } from "./sound";
import { practice } from "./practice";
import { navigation } from "./navigation";
import { flight } from "./flight";
import { dashboard } from "./dashboard";
import { advance, carContact } from "./handling";
import { garage } from "./garage";
import { input } from "./input";
import { cockpit } from "./cockpit";
import { diagnostics } from "./diagnostics";
import { skyline } from "./skyline";
import { configureFiltering, finish } from "./materials";

import * as T from "three";
import { world, type MapData } from "./world";
import "./style.css";
const el = (id: string) => document.getElementById(id)!;
async function start() {
  async function load(): Promise<MapData> {
    if (typeof DecompressionStream !== "undefined") {
      try {
        const r = await fetch("/city/bootstrap.bin");
        if (r.ok && r.body)
          return await new Response(
            r.body.pipeThrough(new DecompressionStream("gzip")),
          ).json();
      } catch {
        console.warn("Retrying geography with the JSON sources");
      }
    }
    const [data, restricted] = await Promise.all(
      [city.map, "/city/access.json"].map(async (url) =>
        (await fetch(url)).json(),
      ),
    );
    data.restricted = Object.values(restricted).flat();
    return data;
  }
  // Resolve worker modules in parallel with the geography bootstrap.
  const worker = new Worker(new URL("./tiles.worker.ts", import.meta.url), {
    type: "module",
  });
  const data = await load().catch((error) => {
    worker.terminate();
    throw error;
  });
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
  scene.fog = new T.FogExp2(0xc2d3db, 0.00215);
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
    bars.position.y = aspect < 1 ? 0.072 : 0.018;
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
  const sun = new T.DirectionalLight(0xffe4bf, 2.83);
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
  scene.add(sun, new T.HemisphereLight(0xd7eaff, 0xefbd94, 1.61));
  const terrain = world(scene, data, worker, () => {
    renderer.shadowMap.needsUpdate = true;
  });
  const cityLife = activity(scene, terrain);
  const { height, stream, blocked, status } = terrain;
  let [x, z, yaw] = data.spawn,
    speed = 0,
    distance = 0,
    last = performance.now(),
    next = 0;
  if (import.meta.env.DEV && window.location.search.includes("bench"))
    Object.assign(window, {
      rideTest: {
        surface: (x: number, z: number) => ({
          y: height(x, z),
          blocked: blocked(x, z),
        }),
        visit(a: number, b: number, heading?: number) {
          if (heading !== undefined) {
            yaw = heading;
            view.reset();
          }
          cityLife.clear();
          feedback.clear();
          x = a;
          z = b;
          speed = 0;
          stream(x, z);
        },
        stats: () => ({
          ...status(),
          vehicle: player.vehicle.id,
          third: player.third,
          activity: cityLife.stats,
          look: camera.rotation.y - yaw,
          landmark: scene
            .getObjectByName("Embassy of T?rkiye")
            ?.position.toArray(),
          ...renderer.info.memory,
          calls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          yaw,
          speed,
          x,
          z,
          distance,
        }),
      },
    });
  let steering = 0,
    lean = 0;
  const drill = new URLSearchParams(location.search).has("practice")
    ? practice()
    : undefined;
  let startPose = data.spawn;
  if (drill) {
    startPose = [-129.55, 22.365, 0.12];
    [x, z, yaw] = startPose;
    const cone = new T.Mesh(
      new T.ConeGeometry(0.32, 0.95, 16),
      new T.MeshStandardMaterial({ color: 0xff5410 }),
    );
    cone.position.set(-173, height(-173, -71) + 0.47, -71);
    scene.add(cone);
  }
  if (import.meta.env.DEV && location.search.includes("bench")) {
    const key = new URLSearchParams(location.search).get("arena");
    const poses: Record<string, typeof startPose> = {
      avenue: [3456.99, -334.62, 2.33],
      approach: [3330, -208, -1.52],
      street: [3426.98, -309.28, -2.59],
      gate: [3440, -256, -2.15],
      stadium: [3290, -154, -2.55],
      ride: [3195.68, -38.67, -0.65],
      shops: [3386, -271, 0.67],
    };
    if (key && Object.hasOwn(poses, key)) {
      startPose = poses[key];
      [x, z, yaw] = startPose;
    }
  }
  function reset() {
    feedback.clear();
    drill?.reset();
    cityLife.clear();
    [x, z, yaw] = startPose;
    view.reset();
    reverseTravel = 0;
    steering = lean = speed = distance = next = 0;
    keys.clear();
  }
  function restart() {
    if (room) room.home();
    else reset();
  }
  const { keys, held } = input(restart);
  const player = garage(
    renderer,
    scene,
    camera,
    (a, b) => blocked(a, b) || cityLife.occupied(a, b),
    height,
    (id) => {
      const occupied = (u: number, v: number) =>
        blocked(u, v) || cityLife.occupied(u, v);
      if (id === "car") return !carContact(x, z, yaw, occupied);
      const d = id === "moto" ? 0.39 : 0;
      return (
        !occupied(x, z) &&
        !occupied(x - d * Math.sin(yaw), z - d * Math.cos(yaw))
      );
    },
  );
  let reverseTravel = 0;
  const dash = dashboard(camera);
  const view = cockpit(camera, bars, height);
  const feedback = roadFeedback(
    (a, b, h) => {
      if (player.vehicle.id === "car")
        return !carContact(
          a,
          b,
          h,
          (u, v) => blocked(u, v) || cityLife.occupied(u, v),
        );
      const probe = player.vehicle.probe || 0;
      return (
        !blocked(a, b) &&
        !blocked(a - Math.sin(h) * probe, b - Math.cos(h) * probe) &&
        !cityLife.occupied(a, b) &&
        !cityLife.occupied(a - Math.sin(h) * probe, b - Math.cos(h) * probe)
      );
    },
    (a, b, h) => {
      if (room || speed || tour.mode !== "riding") return;
      x = a;
      z = b;
      yaw = h;
      steering = lean = 0;
      keys.clear();
      view.reset();
    },
  );
  const tour = flight(
    camera,
    renderer.domElement,
    data,
    terrain,
    (p) => {
      startPose = p;
      reset();
    },
    keys,
    () => player.vehicle.id === "car",
  );
  el("restart").onclick = () => {
    restart();
    el("resume").click();
  };
  const quality = el("quality") as HTMLSelectElement;
  quality.add(new Option("Adaptive", "adaptive"));
  let samples = 0,
    slow = 0,
    stable = 0;
  function adapt(interval: number) {
    if (quality.value !== "adaptive" || document.hidden || interval <= 0)
      return;
    if (interval > 34) slow++;
    if (++samples < 120) return;
    stable = slow <= 3 ? stable + 1 : 0;
    const delta = slow > 24 ? -0.12 : stable >= 4 ? 0.06 : 0;
    samples = slow = 0;
    if (!delta) return;
    stable = 0;
    const cap = Math.min(devicePixelRatio, 1.25);
    const next = T.MathUtils.clamp(
      renderer.getPixelRatio() + delta,
      Math.min(cap, 0.65),
      cap,
    );
    if (next !== renderer.getPixelRatio()) renderer.setPixelRatio(next);
  }
  el("quality").onchange = () => {
    const high = (el("quality") as HTMLSelectElement).value === "high";
    renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        high ? 1.5 : quality.value === "adaptive" ? 1.25 : 0.85,
      ),
    );
    samples = slow = stable = 0;
    renderer.shadowMap.enabled = high;
    renderer.shadowMap.needsUpdate = true;
    resize();
  };
  el("full").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      el("full").textContent = "Fullscreen unavailable";
    }
  };
  el("share").onclick = async () => {
    const link = el("link") as HTMLInputElement;
    link.value =
      location.origin +
      location.pathname +
      "?at=" +
      x.toFixed(2) +
      "," +
      z.toFixed(2);
    link.hidden = false;
    el("share").textContent = "Copy location";
    link.select();
    try {
      await navigator.clipboard.writeText(link.value);
      el("share").textContent = "Link copied";
    } catch {
      el("share").textContent = "Select and copy link";
      link.focus();
      link.select();
    }
  };
  const room = new URLSearchParams(location.search).has("meet")
    ? (await import("./meet")).meet(scene, camera, height, (pose, key) => {
        startPose = pose;
        player.select(key);
        reset();
      })
    : undefined;
  if (room) {
    el("overview").hidden = true;
    el("share").hidden = true;
  } else {
    const solo = document.createElement("div");
    solo.id = "soloTag";
    solo.textContent = "Solo";
    document.body.append(solo);
    const links = document.createElement("div");
    links.id = "entry";
    links.innerHTML =
      '<a href="/?meet=online">Play Online</a><a href="/?meet=private">Create Private Room</a><a href="/?meet=join">Join Room</a>';
    el("flight").querySelector("h1")!.after(links);
    el("land").textContent = "Play Solo";
    links.prepend(el("land"));
    const trial = document.createElement("a");
    trial.href = "/?meet=private&event=trial";
    trial.textContent = "Time trial";
    trial.id = "quickTrial";
    links.append(trial);
    profilePanel(links);
  }
  const map = navigation(data, terrain, tour, drill, room);
  const mix = sound();
  const monitor = diagnostics(renderer, status, cityLife.stats);
  function updateLocation() {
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
    el("district").textContent =
      x >= 3000
        ? "Remera"
        : z < -1500 && x < 900
          ? "Kacyiru"
          : z < -1500 && x >= 900
            ? "Nyarutarama"
            : Math.max(Math.abs(x), Math.abs(z)) <= 730
              ? "Kimihurura"
              : "Central Kigali";
    let nearest = 150,
      label = "";
    for (const [a, b, name] of terrain.places.near(x, z, 150)) {
      const d = Math.hypot(a - x, b - z);
      if (d < nearest) {
        nearest = d;
        label = name + " · " + Math.round(d) + " m";
      }
    }
    el("place").textContent = label;
  }
  // Prepare both static material variants against the live lights without
  // putting placeholder geometry in the visible scene.
  let releasePreview: (() => void) | undefined;
  if (renderer.extensions.has("KHR_parallel_shader_compile")) {
    const preview = new T.Group();
    const geometry = new T.BufferGeometry();
    const texture = new T.Texture();
    texture.colorSpace = T.SRGBColorSpace;
    const ground = finish(texture);
    preview.add(
      new T.Mesh(geometry, terrain.material),
      new T.Mesh(geometry, ground),
    );
    renderer
      .compileAsync(preview, camera, scene)
      .catch((error) => console.warn("Shader preparation", error))
      .finally(() => {
        releasePreview = () => {
          ground.dispose();
          texture.dispose();
          geometry.dispose();
        };
      });
  }
  renderer.setAnimationLoop((now) => {
    adapt(now - last);
    const dt = Math.max(0, Math.min(0.08, (now - last) / 1000));
    last = now;
    terrain.commit();
    tour.update(dt);
    cityLife.update(dt, { x, z }, tour.mode);
    mix(
      tour.mode === "riding",
      speed,
      distance,
      cityLife.audio,
      player.vehicle.audio === "engine",
    );
    if (tour.mode !== "riding") feedback.hide();
    if (tour.mode !== "riding") player.idle(tour.mode, speed);
    if (tour.mode !== "pause" && tour.mode !== "riding") dash(false, 0, 0, 0);
    if (tour.mode !== "pause") bars.visible = tour.mode === "riding";
    if (tour.mode === "riding") {
      drill?.update(x, z, speed);
      stream(x, z, yaw, speed);
      if (room && !room.active) {
        speed = 0;
        keys.clear();
      }
      let reason: string | undefined = room?.obstacle;
      const state =
        room?.competitive(dt, { x, z, yaw, distance }, held) ??
        advance(
          { x, z, yaw, speed, distance, steering, lean },
          player.vehicle,
          dt,
          held,
          height,
          (a, b) => {
            reason =
              room && Math.hypot(a + 129.55, b - 22.365) > 184
                ? "Room edge - turn back"
                : terrain.obstruction(a, b);
            return !!reason;
          },
        );
      ({ x, z, yaw, speed, distance, steering, lean } = state);
      const reversing =
        "reverseTravel" in state && typeof state.reverseTravel === "number"
          ? state.reverseTravel
          : 0;
      reverseTravel += reversing;
      if (cityLife.contact(x, z)) {
        speed *= 0.55;
        reason ??= "Traffic - steer around";
      }
      feedback.update(x, z, yaw, speed, !room && !drill, reason);
      const { grade } = state;
      view.update(
        dt,
        x,
        z,
        yaw,
        steering,
        tour.reduced ? 0 : speed,
        tour.reduced ? 0 : distance,
        tour.reduced ? 0 : lean,
        grade,
        speed,
        player.vehicle.eye,
      );
      bars.visible = !player.follow(
        x,
        z,
        yaw,
        steering,
        lean,
        distance - reverseTravel,
        speed,
        dt,
      );
      const driving = player.vehicle.id === "car";
      dash(
        driving && bars.visible,
        steering,
        -bars.rotation.y,
        -bars.rotation.x,
      );
      if (driving) bars.visible = false;
      el("hud").dataset.heading = String(
        Math.round(T.MathUtils.euclideanModulo((-yaw * 180) / Math.PI, 360)),
      );
      el("speed").textContent = reversing
        ? "R 7"
        : Math.round(speed * 3.6).toString();
      el("stats").textContent =
        Math.round(distance) +
        " m   /   " +
        Math.round(height(x, z)) +
        " m ASL   /   " +
        Math.round(100 * grade) +
        "%";
      if (now >= next) {
        updateLocation();
        next = now + 300;
      }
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
    room?.frame(dt, x, z, yaw, player.vehicle.id, steering, lean);
    renderer.render(scene, camera);
    if (releasePreview && status().ready) {
      releasePreview();
      releasePreview = undefined;
    }
    map(now, x, z, yaw);
    monitor(now);
  });
}
start().catch((e) => {
  el("street").textContent = "World failed to load";
  el("flight").hidden = false;
  el("progress").textContent =
    "Unable to start. Check your connection and WebGL 2 support.";
  const retry = document.createElement("button");
  retry.textContent = "Retry loading";
  retry.onclick = () => location.reload();
  el("land").replaceWith(retry);
  console.error(e);
});
