import { Crowd } from "./walk";
import type { Scene } from "three";
import type { world } from "../world";
import { Graph, loadGraph, along, dist, type Edge, type Point } from "./graph";
import { Models, lengths, widths } from "./models";

export type Terrain = ReturnType<typeof world>;
import { desired, route, touches, red, separated, type Car } from "./traffic";
export function activity(scene: Scene, terrain: Terrain) {
  const parked: Car[] = [];
  const audio = { motor: 0, moto: 0, talk: 0 };
  let decor = 0;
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
  const notice = document.createElement("div");
  notice.id = "cityNotice";
  notice.setAttribute("role", "status");
  document.body.append(notice);
  select.ariaLabel = "City activity";
  for (const value of ["Off", "Light", "Normal"])
    select.add(new Option(value, value));
  select.value =
    new URLSearchParams(location.search).get("activity") === "off"
      ? "Off"
      : "Normal";
  if (new URLSearchParams(location.search).get("activity") === "light")
    select.value = "Light";
  const label = document.createElement("label");
  label.append("City activity ", select);
  document.getElementById("quality")!.closest("label")!.after(label);
  const stats = {
    parked: 0,
    stops: 0,
    people: 0,
    walks: 0,
    connections: 0,
    crossings: 0,
    cars: 0,
    cpu: 0,
    moves: 0,
    turns: 0,
  };
  function clear() {
    pool.push(...cars.splice(0));
    crowd.clear();
    crowd.connections = stats.connections = 0;
    parked.length = 0;
    decor = 0;
    stats.parked = stats.stops = 0;
    audio.motor = audio.moto = audio.talk = 0;
    stats.people = 0;
    stats.cars = 0;
    stats.moves = stats.turns = 0;
    crowd.moved = crowd.crossings = stats.walks = stats.crossings = 0;
    touching = undefined;
    seed = 173;
    spawn = elapsed = 0;
    models.begin();
    models.end();
  }
  function vacant(p: Point, e: Edge, kind: number, other?: Car) {
    return cars.every((c) => c === other || separated(p, e, kind, c));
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
    const message =
      mode === "riding" && select.value !== "Off" && !graph && retry
        ? "City activity unavailable. Retrying..."
        : "";
    if (notice.textContent !== message) notice.textContent = message;
    if (mode === "pause" && select.value !== "Off") return;
    if (mode !== "riding" || select.value === "Off") {
      if (cars.length || parked.length || crowd.people.length || stats.stops)
        clear();
      return;
    }
    if (!graph) {
      if (!loading && performance.now() > retry) {
        loading = true;
        loadGraph()
          .then((g) => {
            graph = g;
            select.dataset.ready = "true";
          })
          .catch(() => {
            retry = performance.now() + 5000;
            dispatchEvent(new Event("activityretry"));
          })
          .finally(() => (loading = false));
      }
      return;
    }
    if (document.hidden) return;
    const start = performance.now();
    elapsed += dt;
    spawn -= dt;
    slow = slow * 0.97 + Math.min(0.1, dt) * 0.03;
    const cap =
      select.value === "Light" ||
      slow > 0.035 ||
      (document.getElementById("quality") as HTMLSelectElement).value === "low"
        ? 5
        : innerWidth < 720
          ? 8
          : rider.z < -1400 && rider.x > 850
            ? 8
            : 12;
    // Local activity profiles are design choices, not measured demand.
    const busy = rider.x > 2600 || (rider.x > 550 && rider.z > -900);
    const civic = rider.z < -1400 && rider.x <= 850;
    decor -= dt;
    if (parked.length > cap - 2) parked.length = cap - 2;
    if (decor <= 0) {
      decor = 0.6;
      for (let i = parked.length - 1; i >= 0; i--)
        if (dist(parked[i], rider) > 105) parked.splice(i, 1);
      const options = graph.spatial
        .near(rider.x, rider.z, 70)
        .filter((e) => e.len > 22 && !(e.flags & 2) && e.width >= 6);
      if (
        options.length &&
        parked.length < Math.min(cap - 2, busy ? 6 : civic ? 2 : 4)
      ) {
        const e = options[(random() >>> 9) % options.length],
          s = e.len * 0.5,
          p = along(e, s, e.width / 2 + 3.55);
        if (
          dist(p, rider) > 13 &&
          dist(p, rider) < 90 &&
          free(p, e, 0) &&
          parked.every((a) => dist(a, p) > 8) &&
          vacant(p, e, 0) &&
          !options.some((n) => {
            const d = Math.max(
              0,
              Math.min(n.len, (p.x - n.x) * n.dx + (p.z - n.z) * n.dz),
            );
            return dist(p, along(n, d, 0)) < n.width / 2 + 1.3;
          })
        )
          parked.push({
            ...p,
            e,
            s,
            kind: 0,
            id: random(),
            speed: 0,
            age: 0,
            stopped: 0,
            visible: 0,
          });
      }
    }
    audio.motor = audio.moto = audio.talk = 0;
    if (spawn <= 0 && cars.length < cap) {
      spawn = 0.16;
      const edges = graph.spatial
        .near(rider.x, rider.z, 135)
        .filter((e) => e.len > 8 && e.width >= 5);
      for (let i = 0; i < 12 && edges.length; i++) {
        const e = edges[(random() >>> 8) % edges.length],
          s = e.len * (0.2 + (random() % 600) / 1000);
        const pick = (random() >>> 12) % 10;
        const kind =
            pick < 3
              ? 1
              : pick === 9 && e.width >= 7
                ? 3
                : pick < (busy ? 7 : 6)
                  ? 0
                  : 2,
          p = along(e, s);
        if (
          dist(p, rider) < 19 ||
          dist(p, rider) > 145 ||
          crowd.people.some((a) => dist(p, a) < 6) ||
          parked.some((a) => dist(p, a) < 5) ||
          !vacant(p, e, kind) ||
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
            visible: 0,
            age: 0,
          }),
        );
        break;
      }
    }
    models.begin(rider);
    for (let i = cars.length - 1; i >= 0; i--) {
      const c = cars[i],
        d = dist(c, rider);
      c.age += dt;
      if (d > 170 || (i >= cap && d > 75)) {
        pool.push(...cars.splice(i, 1));
        continue;
      }
      if (c.age >= (d > 90 ? 0.12 : 0.025) && performance.now() - start < 3) {
        const step = Math.min(0.16, c.age);
        c.age = 0;
        const target = desired(c, cars, rider, graph, elapsed);
        c.speed += Math.max(-5 * step, Math.min(2 * step, target - c.speed));
        const p = route(c, graph, step);
        if ((!p || c.stopped > 13) && d > 85) {
          pool.push(...cars.splice(i, 1));
          continue;
        }
        if (
          p &&
          c.speed > 0.03 &&
          !(
            red(c.e, elapsed) &&
            c.s < c.e.len &&
            c.s + c.speed * step > c.e.len - lengths[c.kind] / 2 - 0.3
          ) &&
          (dist(p, rider) > lengths[c.kind] / 2 + 5 ||
            !touches({ ...c, ...p }, rider, 0.48) ||
            dist(p, rider) > d) &&
          !crowd.people.some((a) => touches({ ...c, ...p }, a, 0.85)) &&
          !parked.some((a) => touches(a, p, widths[c.kind] * 0.5)) &&
          vacant(p, p.e, c.kind, c) &&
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
      const channel = c.kind === 1 ? "moto" : "motor";
      audio[channel] = Math.max(
        audio[channel],
        Math.max(0, 1 - d / 55) ** 2 * (0.3 + (0.7 * c.speed) / 9),
      );
      c.visible = Math.min(1, (c.visible ?? 0) + dt * 2.5);
      models.visibility = Math.min(c.visible, Math.max(0, (170 - d) / 35));
      models.place(c, c.e, terrain.height);
      models.vehicle(c.kind, c.id, d < 85);
    }
    for (const a of parked) {
      a.visible = Math.min(1, (a.visible ?? 0) + dt * 2);
      models.visibility = Math.min(
        a.visible,
        Math.max(0, (105 - dist(a, rider)) / 20),
      );
      models.place(a, a.e, terrain.height);
      models.vehicle(0, a.id, dist(a, rider) < 75);
    }
    models.visibility = 1;
    stats.parked = parked.length;
    stats.stops = 0;
    for (const stop of graph.markers.near(rider.x, rider.z, 85)) {
      if (
        stop.kind !== "bus_stop" ||
        dist(stop, rider) > 85 ||
        stats.stops >= 3
      )
        continue;
      const e = graph.spatial
        .near(stop.x, stop.z, 10)
        .find(
          (n) =>
            n.width >= 6 &&
            Boolean(n.flags & 4) &&
            dist(
              along(
                n,
                Math.max(
                  0,
                  Math.min(
                    n.len,
                    (stop.x - n.x) * n.dx + (stop.z - n.z) * n.dz,
                  ),
                ),
                0,
              ),
              stop,
            ) < 9,
        );
      if (!e || terrain.blocked(stop.x, stop.z)) continue;
      models.place(stop, e, terrain.height);
      models.box(0, 1.32, 0, 0.08, 2.64, 0.08, 0x485750);
      models.box(0, 2.38, 0, 0.65, 0.63, 0.13, 0x176ab4);
      models.box(0, 2.4, 0, 0.43, 0.25, 0.15, 0xf2f6ec);
      stats.stops++;
    }
    crowd.update(
      dt,
      rider,
      graph,
      terrain,
      models,
      cars.concat(parked),
      cap === 5 ? 6 : busy ? cap + 5 : civic ? cap : cap + 2,
      random,
      start,
    );
    for (const p of crowd.people)
      audio.talk = Math.min(
        1,
        audio.talk + Math.max(0, 1 - dist(p, rider) / 25) * 0.42,
      );
    stats.people = crowd.people.length;
    stats.walks = crowd.moved;
    stats.connections = crowd.connections;
    stats.crossings = crowd.crossings;
    models.end();
    stats.cars = cars.length;
    stats.cpu = performance.now() - start;
  }
  select.onchange = clear;
  addEventListener("pagehide", (event) => {
    if (!event.persisted) models.dispose();
  });
  let touching: Car | undefined;
  function contact(x: number, z: number) {
    const p = { x, z };
    const hit =
      cars.find((c) => touches(c, p, 0.22)) ??
      parked.find((c) => touches(c, p, 0.22));
    const fresh = hit !== undefined && hit !== touching;
    touching = hit;
    if (hit) hit.speed = 0;
    return fresh;
  }
  function occupied(x: number, z: number) {
    const hit = (c: Car) => touches(c, { x, z }, 0.27);
    return cars.some(hit) || parked.some(hit);
  }
  return { stats, update, clear, contact, occupied, audio };
}
