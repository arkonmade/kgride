import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(60, 1, 0.03, 100);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setClearColor(0x192429);
const canvas = renderer.domElement;
document.body.prepend(canvas);
function resize() {
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
window.onresize = resize;
resize();
const ui = (id: string) => document.getElementById(id)!;
const keys = new Set<string>();
const key = (e: KeyboardEvent) =>
  (
    ({
      ArrowLeft: "a",
      ArrowRight: "d",
      ArrowUp: "w",
      ArrowDown: "s",
    }) as Record<string, string>
  )[e.key] || e.key.toLowerCase();
window.onkeydown = (e) => keys.add(key(e));
window.onkeyup = (e) => keys.delete(key(e));
window.onblur = () => keys.clear();
document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((btn) => {
  btn.onpointerdown = (e) => {
    btn.setPointerCapture(e.pointerId);
    keys.add(btn.dataset.key!);
  };
  btn.onlostpointercapture = () => keys.delete(btn.dataset.key!);
});
cam.rotation.order = "YXZ";
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    cam.rotation.y = T.MathUtils.clamp(
      cam.rotation.y - e.movementX * 0.002,
      -0.5,
      0.5,
    );
    cam.rotation.x = T.MathUtils.clamp(
      cam.rotation.x - e.movementY * 0.002,
      -0.45,
      0.45,
    );
  }
};
ui("reset").onclick = () => {
  cam.position.set(0, 0, 0);
  cam.rotation.set(0, 0, 0);
};
let mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> | undefined,
  wire = false;
ui("mode").onclick = () => {
  wire = !wire;
  if (mesh) mesh.material.wireframe = wire;
  ui("mode").textContent = wire ? "Texture" : "Wireframe";
};
const params = new URLSearchParams(location.search);
const urban = !params.has("chicago"),
  small = params.get("chicago") === "small";
const base =
  params.has("facade") && urban
    ? "/data/capture693/oblique/"
    : "/data/capture693/";
if (urban) {
  document.querySelector("small")!.textContent =
    "KGRIDE / EXTERNAL TEST · MINNESOTA";
  document.querySelector("h1")!.textContent =
    "Commercial exterior · multi-view";
  document.querySelector("footer aside")!.innerHTML =
    'WASD / arrows · drag to look · Q/E height<br>Partial surface · scale unknown · <a href="https://huggingface.co/datasets/Matt1up/drone-building-scans">Adapted from Matt1up</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>';
}
async function load() {
  const m = urban
    ? await (await fetch(base + "surface.json")).json()
    : {
        lod: [
          {
            path: small ? "small.glb" : "../capture692/detail.glb",
            triangles: small ? 169743 : 353635,
          },
        ],
      };
  const loader = new GLTFLoader();
  if (small)
    loader.setMeshoptDecoder(
      (await import("three/examples/jsm/libs/meshopt_decoder.module.js"))
        .MeshoptDecoder,
    );
  for (const level of m.lod) {
    const model = await loader.loadAsync(base + level.path);
    const next = model.scene.children[0] as T.Mesh<
      T.BufferGeometry,
      T.MeshBasicMaterial
    >;
    if (
      !next.geometry.index ||
      next.geometry.index.count !== level.triangles * 3
    )
      throw Error("Index count mismatch");
    next.material.wireframe = wire;
    if (mesh) {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.map?.dispose();
      mesh.material.dispose();
    }
    if (urban) next.scale.setScalar(6 / m.median);
    mesh = next;
    scene.add(mesh);
    ui("readout").textContent =
      level.path + " · " + level.triangles.toLocaleString() + " triangles";
    document.body.dataset.lod = level.path;
  }
}
load().catch((e) => {
  ui("readout").textContent = mesh
    ? "Detail unavailable · preview retained"
    : "Run dense.py first";
  console.error(e);
});
let last = performance.now();
const axis = (a: string, b: string) =>
  Number(keys.has(a)) - Number(keys.has(b));
renderer.setAnimationLoop((t) => {
  const dt = Math.min(0.06, (t - last) / 1000);
  last = t;
  cam.translateX(dt * axis("d", "a") * 0.55);
  cam.translateZ(dt * axis("s", "w") * 0.8);
  cam.position.y += dt * axis("e", "q") * 0.45;
  cam.position.x = T.MathUtils.clamp(cam.position.x, -0.8, 0.8);
  cam.position.z = T.MathUtils.clamp(cam.position.z, -1.6, 2);
  cam.position.y = T.MathUtils.clamp(cam.position.y, -0.7, 0.7);
  renderer.render(scene, cam);
});
Object.assign(window, {
  study: () => ({
    position: cam.position.toArray(),
    ...renderer.info.memory,
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  }),
});
