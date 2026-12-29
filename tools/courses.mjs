import { readFileSync } from "node:fs";
import { blocked, contact } from "./arena.mjs";
import { carContact } from "../src/handling.ts";
const ids = new Map(),
  points = [],
  edges = [],
  adj = [];
function vertex(x, z) {
  const key = x + "," + z;
  if (!ids.has(key)) {
    ids.set(key, points.length);
    points.push([x, z]);
    adj.push(new Map());
  }
  return ids.get(key);
}
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const seen = new Set();
for (let i = -2; i < 2; i++)
  for (let j = -2; j < 2; j++) {
    const tile = JSON.parse(
      readFileSync("public/world/" + i + "_" + j + ".json"),
    );
    for (const [x, z, u, v, w] of tile.roads) {
      if (w < 4 || Math.max(...[x, z, u, v].map(Math.abs)) > 485) continue;
      const key = [x, z, u, v].join();
      if (seen.has(key)) continue;
      seen.add(key);
      const length = Math.hypot(u - x, v - z),
        yaw = Math.atan2(x - u, z - v);
      if (length < 0.1) continue;
      const steps = Math.ceil(length / 0.45);
      let ok = true;
      for (let t = 0; t <= steps; t++)
        if (
          carContact(
            x + ((u - x) * t) / steps,
            z + ((v - z) * t) / steps,
            yaw,
            blocked,
          )
        ) {
          ok = false;
          break;
        }
      if (!ok) continue;
      let a = vertex(x, z);
      const n = Math.ceil(length / 30);
      for (let k = 1; k <= n; k++) {
        const b =
          k === n
            ? vertex(u, v)
            : vertex(x + ((u - x) * k) / n, z + ((v - z) * k) / n);
        if (!adj[a].has(b)) edges.push([a, b]);
        adj[a].set(b, length / n);
        adj[b].set(a, length / n);
        a = b;
      }
    }
  }
function path(start, end, skip = new Set()) {
  const cost = new Map([[start, 0]]),
    prev = new Map(),
    open = new Set([start]);
  while (open.size) {
    let a;
    for (const id of open)
      if (a === undefined || cost.get(id) < cost.get(a)) a = id;
    open.delete(a);
    if (a === end) {
      const route = [a];
      while (a !== start) {
        a = prev.get(a);
        route.unshift(a);
      }
      return route;
    }
    for (const [b, w] of adj[a]) {
      const d = cost.get(a) + w;
      if (skip.has(b) || d > 1500 || d >= (cost.get(b) ?? Infinity)) continue;
      cost.set(b, d);
      prev.set(b, a);
      open.add(b);
    }
  }
}
const nearest = (x, z) =>
  points.reduce(
    (id, p, k) => (distance(p, [x, z]) < distance(points[id], [x, z]) ? k : id),
    0,
  );
export function course(a, b, mode) {
  if (!points[a] || !points[b] || distance(points[a], points[b]) < 50) return;
  let route = path(a, b);
  if (!route) return;
  if (mode === "circuit") {
    const back = path(b, a, new Set(route.slice(1, -1)));
    if (!back || back.length < 3) return;
    route = route.concat(back.slice(1));
  }
  const line = route.map((id) => points[id]),
    [x, z] = line[0],
    [u, v] = line[1];
  const gates = [];
  let metres = 0;
  for (let i = 1; i < line.length; i++) {
    const len = distance(line[i], line[i - 1]);
    metres += len;
    if (mode === "open") continue;
    const n = Math.ceil(len / 14);
    for (let k = 1; k <= n; k++) {
      const p = line[i].map(
        (v, j) => line[i - 1][j] + ((v - line[i - 1][j]) * k) / n,
      );
      if (
        (k === n && i === line.length - 1) ||
        distance(p, gates.at(-1) || line[0]) > 6
      )
        gates.push(p);
    }
  }
  if (mode === "open") gates.push(line.at(-1));
  return {
    a,
    b,
    start: [x, z, Math.atan2(x - u, z - v)],
    gates,
    laps: mode === "circuit" ? 2 : 1,
    metres: Math.round(metres),
  };
}
const start = nearest(-129, 22);
export const standard =
  course(start, nearest(-77, 153), "fixed") ||
  points.map((_, i) => course(start, i, "fixed")).find(Boolean);
function loop() {
  for (const a of [start, ...points.keys()])
    for (const b of points.keys()) {
      if (
        distance(points[a], points[b]) < 70 ||
        distance(points[a], points[b]) > 200
      )
        continue;
      const c = course(a, b, "circuit");
      if (c && c.metres < 900) return c;
    }
}
export const circuit = loop();
export const map = { points, edges };
export function passGate(p, track, elapsed) {
  const [x, z] = track.gates[p.gate % track.gates.length];
  if (contact(p.pose, { x, z }) > 5) return;
  p.gate++;
  if (p.gate === track.gates.length * track.laps) p.time = elapsed;
}
