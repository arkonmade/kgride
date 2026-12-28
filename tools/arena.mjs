import {
  barrierSpans,
  closedRoad,
  footprint,
  segmentDistance2,
} from "../src/solids.ts";
import { readFileSync } from "node:fs";
import { advance } from "../src/handling.ts";
import { vehicles } from "../src/vehicles.ts";
import { rules as R } from "../src/protocol.ts";
const cells = new Map(),
  relief = new Map();
function register(poly, wall = false) {
  const xs = poly.map((p) => p[0]),
    zs = poly.map((p) => p[1]);
  for (
    let i = Math.floor((Math.min(...xs) - 2) / 20);
    i <= Math.floor((Math.max(...xs) + 2) / 20);
    i++
  )
    for (
      let j = Math.floor((Math.min(...zs) - 2) / 20);
      j <= Math.floor((Math.max(...zs) + 2) / 20);
      j++
    ) {
      const k = i * 1000 + j;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push({ poly, wall });
    }
}
for (let i = -3; i <= 2; i++)
  for (let j = -3; j <= 2; j++) {
    const tile = JSON.parse(
      readFileSync("public/world/" + i + "_" + j + ".json"),
    );
    relief.set(i * 100 + j, tile.relief);
    for (const [poly] of tile.buildings) register(poly);
    for (const [a, b, c, d, kind] of barrierSpans(
      tile.barriers || [],
      tile.gates || [],
    ))
      if (kind !== "gate")
        register(
          [
            [a, b],
            [c, d],
          ],
          true,
        );
  }
for (const list of Object.values(
  JSON.parse(readFileSync("public/city/access.json")),
))
  for (const [a, b, c, d] of list)
    if (
      Math.min(a, c) < 752 &&
      Math.max(a, c) > -752 &&
      Math.min(b, d) < 752 &&
      Math.max(b, d) > -752
    )
      register(
        [
          [a, b],
          [c, d],
        ],
        "access",
      );
export function height(x, z) {
  const i = Math.floor(x / 250),
    j = Math.floor(z / 250),
    g = relief.get(i * 100 + j);
  const u = Math.min(9.999999999, x / 25 - i * 10),
    v = Math.min(9.999999999, z / 25 - j * 10),
    k = Math.floor(u) + 11 * Math.floor(v),
    a = u % 1,
    b = v % 1;
  return (
    (g[k] * (1 - Math.max(a, b)) +
      g[k + (a > b ? 1 : 11)] * Math.abs(a - b) +
      g[k + 12] * Math.min(a, b)) /
    100
  );
}
export function blocked(x, z, sight = false) {
  return Boolean(obstacle(x, z, sight));
}
export function obstacle(x, z, sight = false) {
  if (Math.max(Math.abs(x), Math.abs(z)) >= R.half) return "Arena edge";
  for (const { poly, wall } of cells.get(
    Math.floor(x / 20) * 1000 + Math.floor(z / 20),
  ) || []) {
    if (!wall) {
      if (footprint(x, z, poly)) return "Building";
      continue;
    }
    const [[a, b], [c, d]] = poly;
    if (
      wall === "access"
        ? !sight && closedRoad(x, z, [a, b, c, d])
        : segmentDistance2(x, z, a, b, c, d) < 0.09
    )
      return wall === "access" ? "Restricted road" : "Wall or fence";
  }
}
export function contact(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    d = Math.hypot(dx, dz);
  if (d > R.range) return Infinity;
  const y = height(a.x, a.z) + 1.55,
    dy = height(b.x, b.z) + 1.55 - y;
  const steps = Math.ceil(d / 0.25);
  for (let i = 1; i < steps; i++) {
    const f = i / steps,
      x = a.x + dx * f,
      z = a.z + dz * f;
    if (blocked(x, z, true) || height(x, z) > y + dy * f) return Infinity;
  }
  return Math.hypot(d, dy);
}
export function move(p, dt, now) {
  const [, , gas, brake, turn] =
    now - p.last < 400 ? p.input : ["drive", 0, 0, 1, 0];
  const held = (k) =>
    Number(
      {
        ArrowUp: gas,
        ArrowDown: brake,
        ArrowLeft: turn === 1,
        ArrowRight: turn === -1,
      }[k],
    );
  p.obstacle = undefined;
  p.pose = advance(p.pose, vehicles[p.bike], dt, held, height, (x, z) => {
    p.obstacle = obstacle(x, z);
    return !!p.obstacle;
  });
}
