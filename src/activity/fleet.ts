import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import url from "./precinct.glb?url";

// One scene-owned asset pool. Never allocate an actor for every spawn.
export async function fleet(scene: T.Scene) {
  const source = (await new GLTFLoader().loadAsync(url)).scene;
  const vehicles = new Map<string, T.InstancedMesh>();
  const actors: T.SkinnedMesh[][] = [[], [], []];
  const cursor = [0, 0, 0];
  const names = ["saloon", "moto", "shuttle", "coach", "utility", "tandem"];
  for (const name of names) {
    const model = source.getObjectByName(name) as T.Mesh;
    if (!model) throw Error("Missing fleet asset " + name);
    const mesh = new T.InstancedMesh(model.geometry, model.material, 24);
    mesh.count = 0;
    mesh.name = "arena-" + name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    vehicles.set(name, mesh);
    scene.add(mesh);
  }
  const color = new T.Color();
  return {
    begin() {
      cursor.fill(0);
      for (const group of actors) for (const a of group) a.visible = false;
      for (const m of vehicles.values()) m.count = 0;
    },
    vehicle(root: T.Object3D, id: number, kind: number) {
      const type =
        kind === 0 && id % 3 === 0 ? 4 : kind === 1 && id % 3 === 0 ? 5 : kind;
      const m = vehicles.get(names[type])!;
      if (m.count >= 24) return;
      m.setMatrixAt(m.count, root.matrix);
      const paint =
        kind === 0
          ? [0x8d989c, 0xe8e4d7, 0x6080a2, 0x93342b, 0x424849, 0xffffff][id % 6]
          : 0xffffff;
      m.setColorAt(m.count++, color.setHex(paint));
    },
    person(root: T.Object3D, id: number, swing: number) {
      const v = ((id ^ (id >>> 5)) >>> 0) % 3,
        group = actors[v],
        i = cursor[v]++;
      let a = group[i];
      if (!a) {
        a = clone(source.getObjectByName("walker" + v)!) as T.SkinnedMesh;
        a.material = (a.material as T.MeshStandardMaterial).clone();
        a.frustumCulled = false;
        a.receiveShadow = true;
        scene.add(a);
        group.push(a);
      }
      a.visible = true;
      (a.material as T.MeshStandardMaterial).color.setHex(
        [0xffeeee, 0xc0deff, 0xffe5b8, 0xffffff, 0xb8b7bf][(id >>> 2) % 5],
      );
      a.position.copy(root.position);
      a.rotation.set(0, root.rotation.y, 0);
      const t = performance.now() * 0.002 + id;
      const scale = 0.94 + (id % 9) * 0.014;
      a.scale.setScalar(scale);
      const bones = a.skeleton.bones;
      bones[1].rotation.set(0.035 + 0.012 * Math.sin(t), swing * 0.22, 0);
      bones[2].rotation.y = 0.095 * Math.sin(t * 0.48);
      let foot = 1;
      for (const [j, s] of [
        [3, -1],
        [8, 1],
      ]) {
        const leg = swing * s,
          angle = -leg,
          flex = 0.045 + Math.max(0, -leg) * 0.96;
        bones[j].rotation.x = angle;
        bones[j + 1].rotation.x = flex;
        bones[j + 2].rotation.x = -angle - flex;
        bones[j + 3].rotation.x = leg * 0.83;
        bones[j + 4].rotation.x = -0.17 - Math.max(0, -leg) * 0.41;
        foot = Math.min(
          foot,
          0.765 - 0.406 * Math.cos(angle) - 0.359 * Math.cos(angle + flex),
        );
      }
      a.position.y -= foot * scale;
    },
    end() {
      for (const m of vehicles.values()) {
        m.visible = m.count > 0;
        if (m.visible) {
          m.instanceMatrix.needsUpdate = true;
          m.instanceColor!.needsUpdate = true;
        }
      }
    },
    dispose() {
      for (const m of vehicles.values()) {
        scene.remove(m);
        m.dispose();
      }
      for (const group of actors)
        for (const a of group) {
          scene.remove(a);
          a.skeleton.dispose();
          (a.material as T.Material).dispose();
        }
      source.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
        }
      });
    },
  };
}
