import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { fleet } from "../src/activity/fleet";
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(39, innerWidth / innerHeight, 0.025, 120);
scene.background = new T.Color(0xcad7dc);
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.append(renderer.domElement);
scene.add(new T.HemisphereLight(0xfffffa, 0xb5bac0, 2));
const sun = new T.DirectionalLight(0xffedd9, 2.6);
sun.position.set(2, 7, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0004;
scene.add(sun);
const floor = new T.Mesh(
  new T.PlaneGeometry(100, 100),
  new T.MeshStandardMaterial({ color: 0x8b969b }),
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const pool = await fleet(scene);
const controls = new OrbitControls(camera, renderer.domElement);
const pose = new T.Object3D();
const name = location.search.slice(1) || "car";
const pedestrian = name === "people";
const [kind, id, zoom] = {
  car: [0, 4, 1],
  suv: [0, 3, 1],
  bus: [3, 8, 1.85],
  van: [2, 7, 1.3],
  moto: [1, 3, 0.6],
  people: [0, 0, 0.67],
}[name];
camera.position.set(4.45 * zoom, 1.6 * zoom + 0.47, 5.16 * zoom);
controls.target.set(0, pedestrian ? 0.87 : kind === 1 ? 0.86 : 0.7 * zoom, 0);
controls.update();
addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
renderer.setAnimationLoop((t) => {
  pool.begin();
  if (pedestrian) {
    for (let i = 0; i < 3; i++) {
      pose.position.set((i - 1) * 0.79, 0, -(i - 1) * 0.68);
      pose.rotation.y = 0.15 + i * 0.31;
      pose.updateMatrix();
      pool.person(pose, i, 0.4 * Math.sin(t * 0.004 + i * 2));
    }
  } else pool.vehicle(pose, id, kind);
  pool.end();
  scene.traverse((o) => {
    if (o.isMesh && o !== floor) o.castShadow = true;
  });
  renderer.render(scene, camera);
  document.body.dataset.ready = "yes";
});
