import { Index, inside, source, west, north, east, south } from "./city";
import { landmarks } from "./landmarks";
import { finish } from "./materials";
import { sampler, baseGrid, refine } from "./elevation";
import { environment } from "./environment";
import { type Building } from "./architecture";
import { surface } from "./roads";
import * as T from "three";
type Point = [number, number];

export interface MapData {
  grid: number[];
  restricted: number[][];
  edges: number[];
  background: string[];
  roads: [number, number, number, number, number, string][];
  spawn: [number, number, number];
  trees: Point[];
  places: [number, number, string][];
}
export function world(
  scene: T.Scene,
  data: MapData,
  worker: Worker,
  dirty: () => void,
) {
  data.grid = baseGrid(data.grid, data.edges);
  const height = sampler(data.grid);
  const sites = landmarks(scene, height);
  data.roads = [];
  const fallback = new Map<string, ReturnType<typeof surface>>();
  // At 720 m far clip a four-tile margin covers every visible fallback.
  function backdrop(a: number, b: number) {
    for (const [key, m] of fallback) {
      const [i, j] = key.split("_").map(Number);
      if (Math.max(Math.abs(i - a), Math.abs(j - b)) <= 4) continue;
      m.removeFromParent();
      m.geometry.dispose();
      m.material.dispose();
      fallback.delete(key);
    }
    for (let i = Math.max(west, a - 4); i < Math.min(east, a + 5); i++)
      for (let j = Math.max(north, b - 4); j < Math.min(south, b + 5); j++) {
        const k = i + "_" + j;
        if (fallback.has(k)) continue;
        const m = surface(i * 250, j * 250, height);
        fallback.set(k, m);
        scene.add(m);
      }
  }
  const material = finish();

  worker.postMessage({ grid: data.grid });
  type Tile = {
    group: T.Group;
    buildings: Building[];
    level: number;
    roads: MapData["roads"];
    points: Point[];
    bounds: number[][];
    walls: [number, number, number, number, string][];
  };
  const closed = new Index<number[]>();
  for (const r of data.restricted)
    closed.add(
      r,
      Math.min(r[0], r[2]),
      Math.min(r[1], r[3]),
      Math.max(r[0], r[2]),
      Math.max(r[1], r[3]),
    );
  function restricted(x: number, z: number) {
    for (const [a, b, c, d] of closed.near(x, z, 2)) {
      const dx = c - a,
        dz = d - b,
        len = Math.hypot(dx, dz);
      const along = ((x - a) * dx + (z - b) * dz) / len;
      if (
        along > Math.min(4, len * 0.15) &&
        along < len - Math.min(4, len * 0.15) &&
        Math.abs((x - a) * dz - (z - b) * dx) < 1.8 * len
      )
        return true;
    }
    return false;
  }
  const places = new Index<MapData["places"][number]>();
  for (const p of data.places) places.add(p, p[0], p[1]);
  const indexes = new Map<
    string,
    { streets: Index<MapData["roads"][number]>; colliders: Index<Tile> }
  >();
  function addIndex(key: string, t: Tile) {
    const streets = new Index<MapData["roads"][number]>(),
      colliders = new Index<Tile>();
    indexes.set(key, { streets, colliders });
    for (const r of t.roads)
      if (!restricted((r[0] + r[2]) / 2, (r[1] + r[3]) / 2))
        streets.add(
          r,
          Math.min(r[0], r[2]),
          Math.min(r[1], r[3]),
          Math.max(r[0], r[2]),
          Math.max(r[1], r[3]),
        );
    if (t.level) {
      for (const [a, b, c, d] of t.bounds) colliders.add(t, a, b, c, d);
      for (const [a, b] of t.points) colliders.add(t, a, b);
      for (const [a, b, c, d] of t.walls)
        colliders.add(
          t,
          Math.min(a, c),
          Math.min(b, d),
          Math.max(a, c),
          Math.max(b, d),
        );
    }
  }
  const loaded = new Map<string, Tile>();
  const wanted = new Map<string, number>();
  const pending = new Map<string, number>();
  const latency: number[] = [];
  let errors = 0,
    requests = 0;

  let hits = 0;
  const failures = new Map<string, number>();
  function dispose(key: string) {
    const t = loaded.get(key);
    if (!t) return;
    scene.remove(t.group);
    dirty();
    t.group.traverse((obj) => {
      if (!(obj instanceof T.Mesh)) return;
      if (obj instanceof T.InstancedMesh) obj.dispose();
      if (obj.userData.sharedPlant) return;
      obj.geometry.dispose();
      if (obj.material === material) return;
      const tex = obj.material.map;
      if (tex) {
        tex.image.close?.();
        tex.dispose();
      }
      obj.material.dispose();
    });
    fallback.get(key)!.visible = true;
    loaded.delete(key);
    indexes.delete(key);
  }
  function pump() {
    for (const [key, level] of wanted) {
      if (pending.size >= 2) break;
      if (
        pending.has(key) ||
        loaded.get(key)?.level === level ||
        (failures.get(key) ?? 0) > performance.now()
      )
        continue;
      pending.set(key, performance.now());
      requests++;
      const size =
        level === 2
          ? 1024
          : level === 1
            ? innerWidth < 720
              ? 512
              : 1024
            : 256;
      worker.postMessage({
        key,
        level,
        size,
        budget: (innerWidth < 720 ? 24 : 96) * 1024 * 1024,
        baked: import.meta.env.DEV && location.search.includes("baked"),
        dispatch: performance.timeOrigin + performance.now(),
      });
    }
  }
  const ready: MessageEvent[] = [];
  worker.onmessage = (e) => {
    e.data.arrived = performance.now();
    ready.push(e);
  };
  function commit() {
    // Only one transferable payload enters the scene in a render frame.
    const event = ready.shift();
    if (event) install(event.data);
  }
  function install(m: Record<string, any>) {
    const { key, level, buildings, roads, bitmap } = m;
    const began = performance.now();
    const since = pending.get(key)!;
    pending.delete(key);
    if (m.cancelled) {
      pump();
      return;
    }
    if (m.error) {
      failures.set(key, performance.now() + 3000);
      errors++;
      console.warn("Retrying tile", key);
      pump();
      return;
    }
    if (wanted.get(key) !== level) {
      bitmap.close();
      pump();
      return;
    }
    if (m.hit) hits++;
    failures.delete(key);
    const [x, z] = key
      .split("_")
      .map(Number)
      .map((n: number) => n * 250);
    refine(data.grid, x, z, m.relief);
    sites.update();
    const prepared = performance.now();
    const group = new T.Group();
    const g = new T.BufferGeometry();
    for (const name of ["position", "normal", "color", "finishId"])
      g.setAttribute(
        name,
        new T.BufferAttribute(m[name], name === "finishId" ? 1 : 3),
      );
    if (m.index) g.setIndex(new T.BufferAttribute(m.index, 1));
    const mesh = new T.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    const created = performance.now();
    group.add(mesh, surface(x, z, height, bitmap));
    const surfaced = performance.now();
    const points = environment(
      group,
      { ...data, roads },
      height,
      x,
      z,
      level,
      m.garden,
    );
    const planted = performance.now();
    dispose(key);
    fallback.get(key)!.visible = false;
    scene.add(group);
    dirty();
    const bounds = buildings.map(([pts]: Building) => {
      const xs = pts.map((p) => p[0]),
        zs = pts.map((p) => p[1]);
      return [
        Math.min(...xs) - 0.4,
        Math.min(...zs) - 0.4,
        Math.max(...xs) + 0.4,
        Math.max(...zs) + 0.4,
      ];
    });
    loaded.set(key, {
      group,
      buildings,
      level,
      roads,
      points,
      bounds,
      walls: m.walls,
    });
    addIndex(key, loaded.get(key)!);
    if (import.meta.env.DEV && location.search.includes("bench"))
      window.dispatchEvent(
        new CustomEvent("tileTiming", {
          detail: {
            ...m.stages,
            dispatchToMain: performance.timeOrigin + m.arrived - m.sent,
            frameWait: began - m.arrived,
            terrainMain: prepared - began,
            mainBuffers: created - prepared,
            surface: surfaced - created,
            plants: planted - surfaced,
            indexSwap: performance.now() - planted,
            meshBytes:
              m.position.byteLength +
              m.normal.byteLength +
              m.color.byteLength +
              m.finishId.byteLength +
              (m.index?.byteLength ?? 0),
            worker: m.workerMs,
            paint: m.paintMs,
            assembly: performance.now() - began,
            tile: performance.now() - since,
          },
        }),
      );
    latency.push(performance.now() - since);
    if (latency.length > 128) latency.shift();

    pump();
  }
  let last = "";
  const hold = new Map<string, number>();
  function stream(x: number, z: number, yaw = 0, speed = 0) {
    const a = Math.floor(x / 250),
      b = Math.floor(z / 250),
      center = a + "_" + b;
    if (last !== center) {
      last = center;
      wanted.clear();
      for (let d = 0; d <= 2; d++)
        for (let i = a - 2; i <= a + 2; i++)
          for (let j = b - 2; j <= b + 2; j++)
            if (Math.max(Math.abs(i - a), Math.abs(j - b)) === d) {
              if (!source(i, j)) continue;
              const key = i + "_" + j;
              // Keep both halves of the benchmark at matching quality while riding through the seam.
              const corridor =
                a === -1 &&
                (b === 0 || b === -1) &&
                i === -1 &&
                (j === 0 || j === -1);
              wanted.set(key, corridor ? 2 : 2 - d);
            }
      for (const key of data.background) {
        const [i, j] = key.split("_").map(Number);
        if (Math.max(Math.abs(i - a), Math.abs(j - b)) <= 2) wanted.set(key, 0);
      }
      for (const key of pending.keys())
        if (!wanted.has(key)) worker.postMessage({ key, cancel: true });
      hold.clear();
      if (speed > 2)
        for (const [key, level] of wanted) {
          const old = loaded.get(key)?.level;
          if (old !== undefined && old > level) {
            hold.set(key, level);
            wanted.set(key, old);
          }
        }
      for (const key of loaded.keys()) if (!wanted.has(key)) dispose(key);
      backdrop(a, b);
    }
    // Hold the higher LOD through a 12 m boundary band during motion.
    const edge = Math.min(
      x - a * 250,
      (a + 1) * 250 - x,
      z - b * 250,
      (b + 1) * 250 - z,
    );
    if (hold.size && (edge > 12 || speed <= 2)) {
      for (const [key, level] of hold) wanted.set(key, level);
      hold.clear();
    }
    if (speed > 2) {
      const i = Math.floor((x - Math.sin(yaw) * speed * 6) / 250),
        j = Math.floor((z - Math.cos(yaw) * speed * 6) / 250),
        key = i + "_" + j;
      if (wanted.get(key) === 1) {
        wanted.set(key, 2);
        const rest = [...wanted];
        wanted.clear();
        wanted.set(key, 2);
        for (const [k, v] of rest) wanted.set(k, v);
      }
    }
    data.roads = loaded.get(center)?.roads ?? [];
    pump();
  }
  function status() {
    let matched = 0;
    for (const [key, level] of wanted)
      if (loaded.get(key)?.level === level) matched++;
    return {
      matched,
      total: wanted.size,
      requests,
      hits,
      errors,
      retrying: failures.size,
      latency: latency.at(-1) ?? 0,
      tileP95:
        [...latency].sort((a, b) => a - b)[Math.floor(latency.length * 0.95)] ??
        0,
      count: loaded.size,
      waiting: pending.size,
      center: last,
      ready: wanted.size > 0 && matched === wanted.size && !pending.size,
    };
  }
  function blocked(x: number, z: number) {
    if (
      sites.blocked(x, z) ||
      restricted(x, z) ||
      !inside(x, z) ||
      !loaded.get(Math.floor(x / 250) + "_" + Math.floor(z / 250))?.level
    )
      return true;
    for (const { colliders } of indexes.values())
      for (const t of colliders.near(x, z, 1))
        if (t.level > 0) {
          for (const [a, b, c, d] of t.walls) {
            const dx = c - a,
              dz = d - b,
              f = T.MathUtils.clamp(
                ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1),
                0,
                1,
              );
            if ((x - a - dx * f) ** 2 + (z - b - dz * f) ** 2 < 0.3 ** 2)
              return true;
          }
          for (const [a, b] of t.points)
            if ((x - a) ** 2 + (z - b) ** 2 < 0.55 ** 2) return true;
          for (let k = 0; k < t.buildings.length; k++) {
            const bounds = t.bounds[k];
            if (
              x < bounds[0] ||
              z < bounds[1] ||
              x > bounds[2] ||
              z > bounds[3]
            )
              continue;
            const pts = t.buildings[k][0];
            let inside = false;
            for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
              const [a, b] = pts[i],
                [c, d] = pts[j];
              const u = c - a,
                v = d - b,
                f = T.MathUtils.clamp(
                  ((x - a) * u + (z - b) * v) / (u * u + v * v || 1),
                  0,
                  1,
                );
              if ((x - a - u * f) ** 2 + (z - b - v * f) ** 2 < 0.35 ** 2)
                return true;
              if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a)
                inside = !inside;
            }
            if (inside) return true;
          }
        }
    return false;
  }
  return {
    commit,
    material,
    height,
    stream,
    blocked,
    status,
    places,
    streets: (x: number, z: number, r: number) =>
      Array.from(indexes.values()).flatMap((v) => v.streets.near(x, z, r)),
    failing: () => [...wanted.keys()].some((k) => failures.has(k)),
  };
}
