import * as T from "three";
import { exterior } from "./exterior";
import { vehicles } from "./vehicles";
export function garage(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  blocked: (x: number, z: number) => boolean,
  height: (x: number, z: number) => number,
  canSwitch: (id: keyof typeof vehicles) => boolean,
) {
  let models:
    Record<keyof typeof vehicles, ReturnType<typeof exterior>> | undefined;
  function prepare() {
    if (models) return;
    models = {
      car: exterior(vehicles.car),
      cycle: exterior(vehicles.cycle),
      moto: exterior(vehicles.moto),
    };
    const stage = new T.Scene(),
      lens = new T.PerspectiveCamera(32, 1.6, 0.1, 15);
    stage.background = new T.Color(0x1d393d);
    stage.add(new T.HemisphereLight(0xffffff, 0xcadce4, 2));
    const sun = new T.DirectionalLight(0xffefe1, 2.3);
    sun.position.set(3, 5, -2);
    stage.add(sun);
    lens.position.set(3.8, 1.53, -2);
    lens.lookAt(0, 0.91, 0);
    const size = renderer.getSize(new T.Vector2());
    renderer.setSize(384, 240, false);
    for (const key of ["cycle", "moto", "car"] as const) {
      const m = models[key].root;
      if (key === "car") {
        lens.position.set(5.4, 2.12, -4.2);
        lens.lookAt(0, 0.78, 0);
      }
      stage.add(m);
      renderer.render(stage, lens);
      const button = document.createElement("button");
      button.id = "pick-" + key;
      button.innerHTML =
        '<img alt="" src="' +
        renderer.domElement.toDataURL() +
        '"><b>' +
        vehicles[key].name +
        "</b><small>" +
        (key === "car"
          ? "Four wheels / wide body"
          : key === "cycle"
            ? "Nimble · quick turns"
            : "Fast launch · wide turns") +
        "</small>";
      panel.querySelector("div")!.append(button);
      button.onclick = () => {
        if (document.body.dataset.mode === "pause" && !canSwitch(key)) {
          panel.querySelector("p")!.textContent =
            "Too little room. Move to an open road before switching.";
          return;
        }
        id = key;
        refresh();
        panel.close();
      };
      scene.add(m);
      m.visible = false;
    }
    renderer.setSize(size.x, size.y);
  }
  let id: keyof typeof vehicles = "cycle",
    third = true,
    smoothYaw = 0,
    ground = 0,
    arm = 0;
  const get = (key: string) => document.getElementById(key)!;
  const toggle = document.createElement("button"),
    choose = document.createElement("button"),
    swap = document.createElement("button");
  toggle.id = "perspective";
  toggle.textContent = "Cockpit · C";
  toggle.setAttribute("aria-pressed", "true");
  document.body.append(toggle);
  get("land").before(choose);
  get("restart").before(swap);
  const panel = document.createElement("dialog");
  panel.id = "garage";
  panel.setAttribute("aria-label", "Select vehicle");
  panel.innerHTML =
    "<small>KGRIDE &nbsp; / &nbsp; FREE ROAM</small><h2>Choose your ride</h2><div></div><p>Ride. Race. Hide. Chase.</p><button>Back</button>";
  document.body.append(panel);
  panel.querySelector("button")!.onclick = () => panel.close();
  choose.onclick = swap.onclick = () => {
    prepare();
    panel.showModal();
  };
  function refresh() {
    choose.textContent = vehicles[id].name + " · Change ride";
    swap.textContent = "Switch ride · " + vehicles[id].name;
    const pedal = document.querySelector<HTMLButtonElement>(
      '[data-key="ArrowUp"]',
    )!;
    pedal.textContent = id === "cycle" ? "Pedal" : "Gas";
    pedal.setAttribute("aria-label", pedal.textContent);
    document.body.dataset.vehicle = id;
    panel.querySelector("p")!.textContent =
      "Car reverse: hold Gas + Brake together from rest";
    arm = 0;
  }
  refresh();
  function switchView() {
    if (
      document.querySelector("dialog[open]") ||
      document.body.dataset.mode !== "riding"
    )
      return;
    prepare();
    third = !third;
    arm = 0;
    toggle.textContent = third ? "Cockpit · C" : "Chase · C";
    toggle.setAttribute("aria-pressed", String(third));
  }
  toggle.onclick = switchView;
  addEventListener("keydown", (e) => {
    if (e.code === "KeyC" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey)
      switchView();
  });
  const opts = document.createElement("label");
  opts.innerHTML =
    'Field of view <input aria-label="Field of view" type="range" min="60" max="90" value="72"> Chase distance <input aria-label="Chase distance" type="range" min="0" max="3" step=".25" value="0">';
  get("restart").before(opts);
  const ranges = opts.querySelectorAll("input");
  ranges[0].oninput = () => {
    camera.fov = ranges[0].valueAsNumber;
    camera.updateProjectionMatrix();
  };
  return {
    select(key: keyof typeof vehicles) {
      id = key;
      refresh();
    },
    get vehicle() {
      return vehicles[id];
    },
    get third() {
      return third;
    },
    idle(mode: string, speed: number) {
      swap.hidden = !!document.body.dataset.hunt;
      swap.disabled = speed > 0.01;
      if (swap.disabled) swap.textContent = "Stop to switch rides";
      else swap.textContent = "Switch ride - " + vehicles[id].name;
      swap.title = swap.disabled ? "Brake to a stop before switching" : "";
      if (models && mode !== "pause") {
        models.car.root.visible =
          models.cycle.root.visible =
          models.moto.root.visible =
            false;
        arm = 0;
      }
    },
    follow(
      x: number,
      z: number,
      yaw: number,
      steering: number,
      lean: number,
      distance: number,
      speed: number,
      dt: number,
    ) {
      if (third && !models) prepare();
      if (!models) return false;
      models.car.root.visible =
        models.cycle.root.visible =
        models.moto.root.visible =
          false;
      if (!third) return false;
      const d = vehicles[id],
        y = height(x, z),
        a = arm
          ? T.MathUtils.damp(smoothYaw, camera.rotation.y, 19, dt)
          : camera.rotation.y,
        dx = Math.sin(a),
        dz = Math.cos(a);
      smoothYaw = a;
      ground = arm ? T.MathUtils.damp(ground, y, 18, dt) : y;
      const back = (k: number) =>
        height(x + Math.sin(yaw) * k, z + Math.cos(yaw) * k);
      const pitch = Math.atan2(back(-d.axle / 2) - back(d.axle / 2), d.axle);
      const desired =
        d.chase +
        ranges[1].valueAsNumber +
        Math.min(0.55, speed * 0.03) +
        0.16 * Math.abs(lean) +
        (camera.aspect < 0.8 ? 2 : 0);
      let safe = desired;
      for (let i = 0.35; i < desired + 0.25; i += 0.25) {
        const u = x + dx * i,
          v = z + dz * i;
        if (
          blocked(u, v) ||
          blocked(u + dz * 0.14, v - dx * 0.14) ||
          blocked(u - dz * 0.14, v + dx * 0.14) ||
          height(u, v) > y + 1 + i * 0.3
        ) {
          safe = Math.max(0, i - 0.36);
          break;
        }
      }
      arm = Math.min(
        safe,
        arm ? T.MathUtils.damp(arm, desired, 5, dt) : desired,
      );
      if (arm < (id === "car" ? 2.7 : 1.6)) return false;
      const model = models[id];
      model.root.visible = true;
      model.pose({
        x,
        y: (back(-d.axle / 2) + back(d.axle / 2)) / 2,
        z,
        yaw,
        pitch,
        lean,
        steering,
        distance,
      });
      const rise = 1.39 + arm * 0.31 - Math.sin(pitch) * arm * 0.65;
      camera.position.set(
        x + dx * arm,
        Math.max(ground + rise, height(x + dx * arm, z + dz * arm) + 0.45),
        z + dz * arm,
      );
      const ahead = Math.min(arm * 0.32, 0.45 + speed * 0.055);
      camera.lookAt(
        x - dx * ahead - dz * lean * 0.43,
        ground + (camera.aspect < 0.8 ? 0.58 : 0.97) + Math.sin(pitch) * ahead,
        z - dz * ahead + dx * lean * 0.43,
      );
      return true;
    },
  };
}
