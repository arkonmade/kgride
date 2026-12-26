import * as T from "three";
import { city } from "../../src/city";
export const within = (x: number, z: number) =>
  x >= 3000 && x <= 4000 && z >= -750 && z <= 250;
export function experiment(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  height: (x: number, z: number) => number,
  renderer: T.WebGLRenderer,
  go: (x: number, z: number) => void,
) {
  const ui = document.createElement("details");
  ui.id = "study";
  ui.style.cssText =
    "position:fixed;z-index:100;left:50%;top:12px;transform:translateX(-50%);background:#112930ed;color:white;padding:10px;border-radius:12px;font:14px system-ui;max-width:88vw";
  ui.innerHTML = `<summary style="cursor:pointer;white-space:nowrap">1 km² · <span>Loading photo</span></summary>
<p>BK Arena · Igiraneza Divine · CC0 · April 2026<br>Upper front only. Depth and remaining surfaces estimated.</p>
<label><input type=checkbox checked> Photo surface</label>
<label>Eye height <input type=range min=1 max=4 step=.1 value=1.8></label>
<form><input aria-label="Latitude, longitude" value="-1.952203,30.114803"><button>Find road</button></form>
<output></output>`;
  const style = document.createElement("style");
  style.textContent = `
#study[open]{width:min(330px,86vw);box-sizing:border-box;max-height:70vh;overflow:auto}
#study label{display:block;padding:4px}
#study form{display:flex;gap:6px}
#study form input{min-width:0;flex:1}
#study button{position:static;white-space:nowrap}
@media(max-width:760px){
#study{left:10px!important;transform:none!important;top:14px!important}
#study:not([open]) summary{max-width:43vw;overflow:hidden;text-overflow:ellipsis;font-size:12px}
#study[open]{top:66px!important}
}`;
  document.head.append(style);
  document.body.append(ui);
  const [toggle, eye, coord] = Array.from(ui.querySelectorAll("input")),
    msg = ui.querySelector("output")!,
    title = ui.querySelector("span")!;
  ui.onkeydown = (e) => e.stopPropagation();
  const [lon, lat] = city.origin,
    [sx, sz] = city.scale;
  let mesh: T.Mesh | undefined,
    failed = false,
    override = "";
  const tile = async (i: number, j: number) => {
    const r = await fetch("/city/" + i + "_" + j + ".json");
    if (!r.ok) throw Error("Missing tile");
    return r.json();
  };
  ui.querySelector("form")!.onsubmit = async (e) => {
    e.preventDefault();
    const [a, b] = coord.value.split(",").map(Number),
      x = (b - lon) * sx,
      z = (lat - a) * sz;
    if (!within(x, z)) {
      msg.textContent = override = "Outside Remera test square";
      return;
    }
    try {
      let best = 60;
      let target: number[] = [];
      const files = [];
      for (
        let i = Math.floor((x - 60) / 250);
        i <= Math.floor((x + 60) / 250);
        i++
      )
        for (
          let j = Math.floor((z - 60) / 250);
          j <= Math.floor((z + 60) / 250);
          j++
        )
          files.push(tile(i, j));
      for (const f of await Promise.all(files))
        for (const [u, v, c, d, , name] of f.roads) {
          if (name !== "KG 17 Avenue") continue;
          const m = c - u,
            n = d - v,
            t = T.MathUtils.clamp(
              ((x - u) * m + (z - v) * n) / (m * m + n * n || 1),
              0,
              1,
            );
          const X = u + t * m,
            Z = v + t * n,
            D = Math.hypot(X - x, Z - z);
          if (D < best && within(X, Z)) {
            best = D;
            target = [X, Z];
          }
        }
      if (!target.length) {
        override = "No KG 17 segment within 60 m";
        return;
      }
      go(target[0], target[1]);
      override = "";
    } catch {
      override = "Road data unavailable";
    }
  };
  void Promise.all([
    tile(14, -1),
    new T.TextureLoader().loadAsync("/data/bk691.jpg"),
  ])
    .then(([data, map]) => {
      const ring: number[][] = data.buildings.find(
        (b: any) => b[4]?.osm === "715821982",
      )[0];
      const center = [0, 1].map(
        (k) => ring.reduce((v, p) => v + p[k], 0) / ring.length,
      );
      const base = Math.max(...ring.map(([x, z]) => height(x, z)));
      // Control lines measured in a 1000-wide view. Avoid the event banner,
      // tent, sidewalk, people and vehicles. Keep the lower portals from 6.9.
      const guides = [
        [221, 217, 269, 304],
        [262, 209, 263, 303],
        [312, 203, 259, 302],
        [374, 198, 255, 302],
        [457, 196, 254, 302],
        [573, 201, 258, 303],
        [630, 207, 262, 305],
        [685, 216, 269, 307],
        [706, 221, 274, 308],
      ];
      function sample(x: number, k: number) {
        const i = Math.max(
          1,
          guides.findIndex((p) => x <= p[0]),
        );
        const a = guides[i - 1],
          b = guides[i];
        return a[k] + ((b[k] - a[k]) * (x - a[0])) / (b[0] - a[0]);
      }
      const pos: number[] = [],
        uv: number[] = [],
        idx: number[] = [];
      // Interpolate the mapped front arc. Compress image columns towards tangents.
      for (let i = 0; i < 80; i++) {
        const point = (f: number, glass: boolean, top: boolean) => {
          const j = 12 + f * 7,
            a = ring[Math.floor(j)],
            b = ring[Math.ceil(j)],
            t = j % 1;
          const r = glass ? 0.984 : 1.018;
          const u = 463 + (242 * Math.sin((f - 0.5) * 2.45)) / Math.sin(1.225);
          // Reuse a clear source bay for the occluded strip. Never span a UV seam.
          const mid =
            463 +
            (242 * Math.sin(((i + 0.5) / 80 - 0.5) * 2.45)) / Math.sin(1.225);
          const X =
            !glass && mid >= 374 && mid < 575 ? 244 + (u - 374) * 0.61 : u;
          const y =
            sample(X, glass ? (top ? 2 : 3) : top ? 1 : 2) + (top ? 2 : -2);
          const p = (k: number) =>
            center[k] + r * (T.MathUtils.lerp(a[k], b[k], t) - center[k]);
          pos.push(
            p(0),
            base + (glass ? (top ? 14 : 6.15) : top ? 23.22 : 14),
            p(1),
          );
          uv.push(X / 1000, 1 - (y - 1) / 478);
        };
        for (const glass of [true, false]) {
          const k = pos.length / 3;
          for (const f of [i / 80, (i + 1) / 80]) {
            point(f, glass, false);
            point(f, glass, true);
          }
          idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      mesh = new T.Mesh(
        geo,
        new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false }),
      );
      scene.add(mesh);
      document.body.dataset.photo = "ready";
    })
    .catch(() => {
      failed = true;
      document.body.dataset.photo = "failed";
    });
  return (x: number, z: number, mode: string) => {
    ui.style.display = mode === "riding" ? "" : "none";
    if (mode === "riding") camera.position.y += Number(eye.value) - 1.8;
    if (mesh) mesh.visible = toggle.checked;
    title.textContent = failed
      ? "Photo unavailable"
      : !mesh
        ? "Loading photo"
        : toggle.checked
          ? "Photo + estimated shell"
          : "6.9 shell";
    if (ui.open)
      msg.textContent =
        override ||
        [(lat - z / sz).toFixed(6), (lon + x / sx).toFixed(6)].join(", ");
  };
}
