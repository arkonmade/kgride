import * as T from "three";
import type { MapData } from "./world";
type Pose = MapData["spawn"];
export const get = (id: string) => document.getElementById(id)!;
export function flight(
  camera: T.PerspectiveCamera,
  canvas: HTMLCanvasElement,
  data: MapData,
  world: ReturnType<typeof import("./world").world>,
  land: (p: Pose) => void,
  keys: Set<string>,
) {
  const reduced = get("reduce") as HTMLInputElement;
  reduced.checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pending = false;
  let mode = "overview",
    target: Pose = data.spawn,
    angle = 0,
    altitude = 205,
    elapsed = 0,
    street = "KG 2 Avenue";
  const pin = new T.Mesh(
    new T.ConeGeometry(3, 9, 16),
    new T.MeshBasicMaterial({ color: 0xc4fa69, depthTest: false }),
  );
  pin.rotation.x = Math.PI;
  pin.renderOrder = 10;
  camera.parent!.add(pin);
  const set = (m: string) => {
    get("link").hidden = true;
    mode = m;
    keys.clear();
    document.body.dataset.mode = m;
    get("menu").hidden = m !== "pause";
    get("flight").hidden = m === "riding" || m === "pause";
  };
  set(
    location.search.includes("bench") ||
      new URLSearchParams(location.search).has("ride")
      ? "riding"
      : "overview",
  );
  const bounds = (x: number) => T.MathUtils.clamp(x, -730, 730);
  function select(x: number, z: number) {
    pending = false;
    let best = Infinity;
    street = "";
    target = [bounds(x), bounds(z), 0];
    for (const [a, b, c, d, w, n] of world.streets()) {
      const u = c - a,
        v = d - b;
      if (w < 4 || !Math.hypot(u, v)) continue;
      const t = T.MathUtils.clamp(
          ((x - a) * u + (z - b) * v) / (u * u + v * v),
          0,
          1,
        ),
        X = a + t * u,
        Z = b + t * v;
      const dist = Math.hypot(x - X, z - Z);
      if (
        dist < best &&
        dist < 85 &&
        Math.max(Math.abs(X), Math.abs(Z)) <= 730
      ) {
        best = dist;
        target = [X, Z, Math.atan2(-u, -v)];
        street = n || "Local street";
      }
    }
    elapsed = 0;
    set("overview");
  }
  let drag: { x: number; z: number; u: number; v: number } | undefined;
  canvas.addEventListener("pointerdown", (e) => {
    if (mode !== "overview") return;
    pending = false;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: target[0], z: target[1], u: e.clientX, v: e.clientY };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || mode !== "overview") return;
    const u = ((drag.u - e.clientX) * altitude * 1.5) / innerHeight,
      v = ((drag.v - e.clientY) * altitude * 1.8) / innerHeight;
    target = [
      bounds(drag.x + u * Math.cos(angle) + v * Math.sin(angle)),
      bounds(drag.z - u * Math.sin(angle) + v * Math.cos(angle)),
      0,
    ];
    street = "";
  });
  canvas.addEventListener("pointercancel", () => (drag = undefined));
  canvas.addEventListener("pointerup", (e) => {
    if (!drag || mode !== "overview") return;
    const click = Math.hypot(e.clientX - drag.u, e.clientY - drag.v) < 5;
    drag = undefined;
    if (!click) {
      pending = true;
      street = "";
      return;
    }
    const ray = new T.Raycaster();
    ray.setFromCamera(
      new T.Vector2(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      ),
      camera,
    );
    for (let i = 0; i < 710; i += 2) {
      const p = ray.ray.at(i, new T.Vector3());
      if (Math.max(Math.abs(p.x), Math.abs(p.z)) > 740) continue;
      if (p.y <= world.height(p.x, p.z)) return select(p.x, p.z);
    }
  });
  const zoom = (factor: number) =>
    (altitude = T.MathUtils.clamp(altitude * factor, 55, 330));
  canvas.onwheel = (e) => {
    if (mode === "overview") zoom(e.deltaY > 0 ? 1.15 : 0.87);
  };
  get("in").onclick = () => zoom(0.75);
  get("out").onclick = () => zoom(1.33);
  get("left").onclick = () => (angle += 0.4);
  get("right").onclick = () => (angle -= 0.4);
  get("pause").onclick = () => set("pause");
  get("resume").onclick = () => set("riding");
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ["pause", "riding"].includes(mode))
      set(mode === "pause" ? "riding" : "pause");
  });
  get("overview").onclick = () => select(camera.position.x, camera.position.z);
  get("land").onclick = () => {
    if (
      mode === "overview" &&
      street &&
      world.status().ready &&
      !world.blocked(target[0], target[1])
    ) {
      elapsed = 0;
      set("descent");
    }
  };
  const coords = new URLSearchParams(location.search)
    .get("at")
    ?.split(",")
    .map(Number);
  if (
    coords?.length === 2 &&
    coords.every((n) => Number.isFinite(n) && Math.abs(n) <= 730)
  ) {
    target = [coords[0], coords[1], 0];
    pending = true;
    street = "";
    set("overview");
  }
  return {
    get reduced() {
      return reduced.checked;
    },
    select,
    get target() {
      return target;
    },
    get angle() {
      return angle;
    },
    locate(x: number, z: number) {
      set("overview");
      elapsed = 0;
      street = "";
      target = [bounds(x), bounds(z), 0];
      pending = true;
      (get("land") as HTMLButtonElement).disabled = true;
    },
    get mode() {
      return mode;
    },
    update(dt: number) {
      const aerial = mode === "overview" || mode === "descent";
      pin.visible = mode === "overview";
      if (!aerial) return;
      const [x, z, yaw] = target;
      world.stream(x, z);
      const s = world.status();
      if (pending && s.ready) {
        select(x, z);
        return;
      }
      const valid = s.ready && street && !world.blocked(x, z);
      (get("land") as HTMLButtonElement).disabled =
        !valid || mode === "descent";
      get("progress").textContent = world.failing()
        ? "Tile unavailable. Retrying..."
        : !s.ready
          ? "Loading streets... " + s.count + " tiles"
          : !valid
            ? "Choose another road"
            : mode === "descent"
              ? "Descending..."
              : street;
      if (mode === "descent" && !valid) {
        elapsed = 0;
        set("overview");
      }
      if (mode === "descent" && valid) elapsed += reduced.checked ? 3 : dt;
      const f = T.MathUtils.smootherstep(elapsed, 0, 2.5),
        h = world.height(x, z);
      pin.position.set(x, h + 5, z);
      camera.position.set(
        x + Math.sin(angle) * altitude * 0.4 * (1 - f) ** 3,
        h + 1.8 + altitude * (1 - f),
        z + Math.cos(angle) * altitude * 0.4 * (1 - f) ** 3,
      );
      const delta = yaw - angle;
      camera.rotation.set(
        T.MathUtils.lerp(-1.19, -0.075, f),
        angle + Math.atan2(Math.sin(delta), Math.cos(delta)) * f,
        0,
      );
      if (f === 1) {
        land(target);
        set("riding");
        pin.visible = false;
      }
    },
  };
}
