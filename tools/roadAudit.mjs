import { alternateStart } from "../src/landing.ts";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  barrierSpans,
  closedRoad,
  footprint,
  roadTree,
  segmentDistance2,
} from "../src/solids.ts";
import { blocked } from "./arena.mjs";
import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
const { inside } = await server
  .ssrLoadModule("/src/city.ts")
  .finally(() => server.close());
const playArea = {},
  edgeCases = [];
const read = (p) => JSON.parse(readFileSync(p));
const tiles = new Map(),
  roads = new Map(),
  cells = new Map();
const cell = (x) => Math.floor(x / 20);
function index(kind, poly) {
  const xs = poly.map((p) => p[0]),
    zs = poly.map((p) => p[1]);
  for (let i = cell(Math.min(...xs) - 2); i <= cell(Math.max(...xs) + 2); i++)
    for (
      let j = cell(Math.min(...zs) - 2);
      j <= cell(Math.max(...zs) + 2);
      j++
    ) {
      const k = i * 1000 + j;
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k).push({ kind, poly });
    }
}
let openings = 0;
for (const {
  id,
  box: [a, b, c, d],
} of read("src/city.json").regions)
  for (let i = a; i < c; i++)
    for (let j = b; j < d; j++) {
      const k = i + "_" + j;
      if (tiles.has(k)) continue;
      const t = read(
        "public/" + (id === "pilot" ? "world" : "city") + "/" + k + ".json",
      );
      tiles.set(k, t);
      for (const r of t.roads) roads.set(JSON.stringify(r), r);
      for (const [poly] of t.buildings) index("building", poly);
      for (const [x, z, X, Z, kind] of barrierSpans(
        t.barriers || [],
        t.gates || [],
      )) {
        if (kind === "gate") openings++;
        else
          index("barrier", [
            [x, z],
            [X, Z],
          ]);
      }
    }
for (const list of Object.values(read("public/city/access.json")))
  for (const [a, b, c, d] of list)
    index("access", [
      [a, b],
      [c, d],
    ]);
let relocated = 0,
  omitted = 0;
for (const [x, z] of read("public/city/map.json").trees) {
  const t = tiles.get(Math.floor(x / 250) + "_" + Math.floor(z / 250));
  if (!t) continue;
  index("rawTree", [[x, z]]);
  const p = roadTree(x, z, t.roads);
  if (!p) omitted++;
  else {
    if (x !== p[0] || z !== p[1]) relocated++;
    index("placedTree", [p]);
  }
}
const hits = {},
  examples = {};
const totals = { restricted: 0, offset: 0, unresolved: 0 },
  combinations = {},
  conflicts = [];
function collisions(x, z, raw = false) {
  const seen = new Set();
  for (const { kind, poly } of cells.get(cell(x) * 1000 + cell(z)) || []) {
    if (seen.has(kind) || (!raw && kind === "rawTree")) continue;
    const [[u, v], [U, V] = []] = poly;
    if (
      kind === "building"
        ? footprint(x, z, poly)
        : kind === "barrier"
          ? segmentDistance2(x, z, u, v, U, V) < 0.09
          : kind === "access"
            ? closedRoad(x, z, [u, v, U, V])
            : Math.hypot(x - u, z - v) < 0.55
    ) {
      seen.add(kind);
    }
  }
  return seen;
}
function classify(seen) {
  if (seen.has("access")) return "Restricted road";
  if (seen.has("barrier")) return "Wall or fence";
  if (seen.has("building")) return "Building";
  if (seen.has("placedTree")) return "Tree or fixture";
}
function stop(x, z) {
  if (!tiles.has(Math.floor(x / 250) + "_" + Math.floor(z / 250)))
    return "Map edge";
  return classify(collisions(x, z));
}
let samples = 0;
for (const [a, b, c, d, width, name] of roads.values()) {
  const n = Math.ceil(Math.hypot(c - a, d - b) / 2);
  for (let i = 0; i < n; i++) {
    const x = a + ((c - a) * (i + 0.5)) / n,
      z = b + ((d - b) * (i + 0.5)) / n;
    if (!tiles.has(Math.floor(x / 250) + "_" + Math.floor(z / 250))) continue;
    samples++;
    const seen = collisions(x, z, true);
    const issue = classify(seen);
    // Keep original raw tile metrics for comparison, then apply the live outer inset.
    let cause = "clear";
    if (!inside(x, z)) {
      cause = "edge";
      edgeCases.push([x, z, name, issue]);
    } else if (issue === "Restricted road") cause = "restricted";
    else if (issue) {
      const yaw = Math.atan2(a - c, b - d);
      const pose = alternateStart(x, z, yaw, width, (u, v) =>
        inside(u, v) ? stop(u, v) : "Map edge",
      );
      cause =
        (width < 4 ? "narrow " : "wide ") +
        issue +
        (pose ? " offset" : " blocked");
    }
    playArea[cause] = (playArea[cause] ?? 0) + 1;
    if (issue) {
      const yaw = Math.atan2(a - c, b - d);
      const alternative =
        issue === "Restricted road"
          ? undefined
          : alternateStart(x, z, yaw, width, stop);
      const category =
        issue === "Restricted road"
          ? "restricted"
          : alternative
            ? "offset"
            : "unresolved";
      totals[category]++;
      const combination = [...seen]
        .filter((k) => k !== "rawTree")
        .sort()
        .join("+");
      combinations[combination] = (combinations[combination] || 0) + 1;
      conflicts.push({ x, z, yaw, width, name, issue, category, alternative });
    }
    for (const kind of seen) {
      hits[kind] = (hits[kind] || 0) + 1;
      (examples[kind] ??= []).push([x, z, name]);
    }
  }
}
const startCounts = {};
for (const { width, category, issue } of conflicts) {
  if (category === "restricted") continue;
  const key = [width >= 4 ? "eligible" : "narrow", issue, category].join(" / ");
  startCounts[key] = (startCounts[key] ?? 0) + 1;
}
assert.equal(samples, 196424);
assert.equal(totals.restricted, 2506);
assert.equal(conflicts.length, 2963);
assert.equal(totals.offset, 127);
assert.equal(
  Object.values(playArea).reduce((a, b) => a + b, 0),
  samples,
);
const result = {
  playArea,
  startCounts,
  totals,
  combinations,
  tiles: tiles.size,
  roads: roads.size,
  samples,
  openings,
  relocated,
  omitted,
  hits,
};
console.log(result);
writeFileSync(
  "data/rcA-road.json",
  JSON.stringify({ result, examples, conflicts, edgeCases }),
);
assert.equal(tiles.size, 400);
assert(blocked(153, 340));
assert(closedRoad(153, 340, read("public/city/access.json")["554690139"][0]));
for (const line of [
  [0, 0, 10, 0, "wall"],
  [10, 0, 0, 0, "wall"],
]) {
  const spans = [...barrierSpans([line], [[5, 0]])];
  assert.deepEqual(
    spans.map((s) => s[4]),
    ["wall", "wall", "gate", "wall", "wall"],
  );
}
assert((hits.placedTree || 0) <= (hits.rawTree || 0));
