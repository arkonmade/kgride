import { Crowd } from "./walk";
import type { Scene } from "three";
import type { world } from "../world";
import { Graph, loadGraph, along, dist, type Edge, type Point } from "./graph";
import { Models, lengths, widths } from "./models";

export type Terrain = ReturnType<typeof world>;
import { desired, route, touches, type Car } from "./traffic";
export function activity(scene: Scene, terrain: Terrain) {
  const crowd = new Crowd();
  const models = new Models(scene);
  const cars: Car[] = [],
    pool: Car[] = [];
  let graph: Graph | undefined,
    loading = false,
    retry = 0,
    elapsed = 0,
    seed = 173,
    slow = 0,
    spawn = 0;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed;
  }
  const select = document.createElement("select");
  select.id = "activity";
  select.ariaLabel = "City activity";
  for (const value of ["Off", "Light", "Normal"])
    select.add(new Option(value, value));
  select.value =
    new URLSearchParams(location.search).get("activity") === "off"
      ? "Off"
      : "Normal";
  const label = document.createElement("label");
  label.append("City activity ", select);
  document.getElementById("quality")!.closest("label")!.after(label);
  const stats = {
    people: 0,
    walks: 0,
    crossings: 0,
    cars: 0,
    cpu: 0,
    moves: 0,
    turns: 0,
  };
  function clear() {
    pool.push(...cars.splice(0));
    crowd.clear();
    stats.people = 0;
    stats.cars = 0;
    seed = 173;
    spawn = elapsed = 0;
    models.begin();
    models.end();
  }
  function vacant(p: Point, kind: number, other?: Car) {
    return cars.every(
      (c) =>
        c === other ||
        dist(c, p) > (lengths[kind] + lengths[c.kind]) * 0.5 + 0.6,
    );
  }
  function free(p: Point, e: Edge, k: number) {
    const l = lengths[k] * 0.46,
      w = widths[k] * 0.45;
    if (terrain.blocked(p.x, p.z)) return false;
    for (const a of [-l, l])
      for (const b of [-w, w])
        if (
          terrain.blocked(p.x + a * e.dx - b * e.dz, p.z + a * e.dz + b * e.dx)
        )
          return false;
    return true;
  }
  function update(dt: number, rider: Point, mode: string) {
    stats.cpu = 0;
    if (mode === "pause" && select.value !== "Off") return;
    if (mode !== "riding" || select.value === "Off") {
      if (cars.length || crowd.people.length) clear();
      return;
    }
    if (!graph) {
      if (!loading && performance.now() > retry) {
        loading = true;
        loadGraph()
          .then((g) => (graph = g))
          .catch(() => (retry = performance.now() + 5000))
          .finally(() => (loading = false));
      }
      return;
    }
    const start = performance.now();
    elapsed += dt;
    spawn -= dt;
    slow = slow * 0.97 + Math.min(0.1, dt) * 0.03;
    const cap =
      select.value === "Light" || slow > 0.035 ? 5 : innerWidth < 720 ? 8 : 12;
    if (spawn <= 0 && cars.length < cap) {
      spawn = 0.16;
      const edges = graph.spatial
        .near(rider.x, rider.z, 135)
        .filter((e) => e.len > 8 && e.width >= 5);
      for (let i = 0; i < 12 && edges.length; i++) {
        const e = edges[random() % edges.length],
          s = e.len * (0.2 + (random() % 600) / 1000);
        const kind = (random() >>> 12) % (e.width >= 7 ? 4 : 3),
          p = along(e, s);
        if (
          dist(p, rider) < 19 ||
          dist(p, rider) > 145 ||
          crowd.people.some((a) => dist(p, a) < 6) ||
          !vacant(p, kind) ||
          !free(p, e, kind)
        )
          continue;
        cars.push(
          Object.assign(pool.pop() ?? ({} as Car), p, {
            kind,
            e,
            s,
            id: random(),
            speed: 2,
            stopped: 0,
            age: 0,
          }),
        );
        break;
      }
    }
    models.begin();
    for (let i = cars.length - 1; i >= 0; i--) {
      const c = cars[i],
        d = dist(c, rider);
      c.age += dt;
      if (d > 170 || i >= cap) {
        pool.push(...cars.splice(i, 1));
        continue;
      }
      if (c.age >= (d > 90 ? 0.12 : 0.025) && performance.now() - start < 3) {
        const step = Math.min(0.16, c.age);
        c.age = 0;
        const target = desired(c, cars, rider, graph, elapsed);
        c.speed += Math.max(-5 * step, Math.min(2 * step, target - c.speed));
        const p = route(c, graph, step);
        if (!p || c.stopped > 7) {
          pool.push(...cars.splice(i, 1));
          continue;
        }
        if (
          c.speed > 0.03 &&
          dist(p, rider) > lengths[c.kind] / 2 + 1.2 &&
          !crowd.people.some((a) => touches({ ...c, ...p }, a, 0.85)) &&
          vacant(p, c.kind, c) &&
          !terrain.blocked(p.x, p.z)
        ) {
          if (c.e !== p.e) stats.turns++;
          Object.assign(c, p);
          stats.moves++;
          c.stopped = 0;
        } else {
          c.speed = 0;
          c.stopped += step;
        }
      }
      models.place(c, c.e, terrain.height);
      models.vehicle(c.kind, c.id, d < 85);
    }
    crowd.update(
      dt,
      rider,
      graph,
      terrain,
      models,
      cars,
      cap + 2,
      random,
      start,
    );
    stats.people = crowd.people.length;
    stats.walks = crowd.moved;
    stats.crossings = crowd.crossings;
    models.end();
    stats.cars = cars.length;
    stats.cpu = performance.now() - start;
  }
  select.onchange = clear;
  addEventListener("pagehide", (event) => {
    if (!event.persisted) models.dispose();
  });
  function contact(x: number, z: number) {
    const hit = cars.find((c) => touches(c, { x, z }));
    if (!hit) return false;
    // Slow the rider, then clear the yielding vehicle so a narrow lane cannot trap a rider.
    pool.push(...cars.splice(cars.indexOf(hit), 1));
    return true;
  }
  return { stats, update, clear, contact };
}
