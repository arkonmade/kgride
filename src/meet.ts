import * as T from "three";
import { exterior } from "./exterior";
import { vehicles } from "./vehicles";
type Id = keyof typeof vehicles;
type Snapshot = [number, string, Id, number, number, number, number, number];
export function meet(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  height: (x: number, z: number) => number,
  join: (pose: [number, number, number], id: Id) => void,
) {
  const panel = document.createElement("dialog");
  panel.id = "meet";
  const invite = location.hash.slice(1);
  panel.innerHTML =
    '<form><h2>KG 2 · Free roam</h2><label>Guest name <input required maxlength="14" pattern="[A-Za-z0-9][A-Za-z0-9 _\\-]{0,13}" value="Rider"></label><select aria-label="Ride"><option value="cycle">Bicycle</option><option value="moto">Motorcycle</option></select><button>' +
    (invite ? "Join room" : "Start room") +
    "</button><p>Use a nickname. Keep the invite private.</p></form>";
  const bar = document.createElement("div");
  bar.id = "online";
  const state = document.createElement("b"),
    link = document.createElement("button"),
    field = document.createElement("input");
  link.textContent = "Invite";
  field.readOnly = true;
  field.hidden = true;
  field.ariaLabel = "Private invitation";
  bar.append(state, link, field);
  document.body.append(panel, bar);
  link.onclick = async () => {
    field.hidden = !field.hidden;
    if (!field.hidden) {
      field.select();
      try {
        await navigator.clipboard.writeText(field.value);
        link.textContent = "Copied";
      } catch {
        link.textContent = "Copy link";
      }
    }
  };
  panel.oncancel = (e) => e.preventDefault();
  panel.showModal();
  const peers = new Map<number, ReturnType<typeof create>>();
  function create(s: Snapshot) {
    const model = exterior(vehicles[s[2]]),
      label = document.createElement("div");
    label.className = "guest";
    label.textContent = s[1] + " #" + s[0];
    label.dataset.vehicle = s[2];
    document.body.append(label);
    scene.add(model.root);
    return { model, label, s, x: s[3], z: s[4], yaw: s[5], distance: 0 };
  }
  function remove(id: number) {
    const p = peers.get(id)!;
    p.label.remove();
    scene.remove(p.model.root);
    p.model.root.traverse((m) => {
      if (m instanceof T.Mesh) m.geometry.dispose();
    });
    peers.delete(id);
  }
  let socket: WebSocket | undefined,
    self = -1,
    last = 0;
  const form = panel.querySelector("form")!;
  form.onsubmit = (e) => {
    e.preventDefault();
    panel.close();
    state.textContent = "Connecting";
    const ws = (socket = new WebSocket("ws://" + location.host + "/meet"));
    ws.onopen = () =>
      ws.send(
        JSON.stringify([
          invite,
          form.querySelector("input")!.value,
          form.querySelector("select")!.value,
        ]),
      );
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (!Array.isArray(data)) {
        self = data.id;
        field.value = location.origin + "/?meet&ride&activity=off#" + data.key;
        join(data.spawn, form.querySelector("select")!.value as Id);
        return;
      }
      const rows = data as Snapshot[];
      state.textContent = rows.length + " online · #" + self;
      for (const id of peers.keys())
        if (!rows.some((row) => row[0] === id)) remove(id);
      for (const row of rows) {
        const id = row[0];
        if (id === self) continue;
        if (peers.get(id)?.s[2] !== row[2] && peers.has(id)) remove(id);
        if (!peers.has(id)) peers.set(id, create(row));
        peers.get(id)!.s = row;
      }
    };
    ws.onclose = () => {
      for (const id of peers.keys()) remove(id);
      state.textContent = "Offline · reload to retry";
      link.hidden = field.hidden = true;
    };
  };
  addEventListener("pagehide", () => socket?.close());
  return {
    draw(c: CanvasRenderingContext2D, X: number, Z: number) {
      for (const { x, z } of peers.values()) {
        c.beginPath();
        const radius = Math.hypot(x - X, z - Z);
        const scale = Math.min(144, Math.max(radius, 34)) / (radius || 1);
        c.arc(180 + (x - X) * scale, 180 + (z - Z) * scale, 9, 0, Math.PI * 2);
        c.fillStyle = "#fa46da";
        c.fill();
        c.strokeStyle = "white";
        c.lineWidth = 2;
        c.stroke();
      }
    },
    frame(
      dt: number,
      x: number,
      z: number,
      yaw: number,
      id: Id,
      steering: number,
      lean: number,
    ) {
      const now = performance.now();
      if (
        socket?.readyState === 1 &&
        self >= 0 &&
        now - last >= 96 &&
        socket.bufferedAmount < 2048
      ) {
        last = now;
        socket.send(
          JSON.stringify([
            id,
            ...[x, z, yaw, steering, lean].map((n) => +n.toFixed(3)),
          ]),
        );
      }
      camera.updateMatrixWorld();
      for (const p of peers.values()) {
        const [, , , u, v, a, turn, roll] = p.s;
        const t =
          Math.hypot(u - p.x, v - p.z) > 10 ? 1 : 1 - Math.exp(-dt * 15);
        p.distance += Math.hypot(u - p.x, v - p.z) * t;
        p.x += (u - p.x) * t;
        p.z += (v - p.z) * t;
        p.yaw += Math.atan2(Math.sin(a - p.yaw), Math.cos(a - p.yaw)) * t;
        const y = height(p.x, p.z),
          dx = Math.sin(p.yaw) * 0.6,
          dz = Math.cos(p.yaw) * 0.6;
        const pitch = Math.atan2(
          height(p.x - dx, p.z - dz) - height(p.x + dx, p.z + dz),
          1.2,
        );
        p.model.pose({
          x: p.x,
          z: p.z,
          y,
          yaw: p.yaw,
          steering: turn,
          lean: roll,
          distance: p.distance,
          pitch,
        });
        const point = new T.Vector3(p.x, y + 2.12, p.z).project(camera);
        p.label.hidden =
          Math.abs(point.x) > 1 ||
          Math.abs(point.y) > 1 ||
          Math.abs(point.z) > 1;
        p.label.style.left = (1 + point.x) * 50 + "%";
        p.label.style.top = (1 - point.y) * 50 + "%";
        p.label.dataset.x = p.x.toFixed(2);
        p.label.dataset.z = p.z.toFixed(2);
      }
    },
  };
}
