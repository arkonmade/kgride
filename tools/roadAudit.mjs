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
let samples = 0;
for (const [a, b, c, d, , name] of roads.values()) {
  const n = Math.ceil(Math.hypot(c - a, d - b) / 2);
  for (let i = 0; i < n; i++) {
    const x = a + ((c - a) * (i + 0.5)) / n,
      z = b + ((d - b) * (i + 0.5)) / n;
    if (!tiles.has(Math.floor(x / 250) + "_" + Math.floor(z / 250))) continue;
    samples++;
    const seen = new Set();
    for (const { kind, poly } of cells.get(cell(x) * 1000 + cell(z)) || []) {
      if (seen.has(kind)) continue;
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
        hits[kind] = (hits[kind] || 0) + 1;
        (examples[kind] ??= []).push([x, z, name]);
      }
    }
  }
}
const result = {
  tiles: tiles.size,
  roads: roads.size,
  samples,
  openings,
  relocated,
  omitted,
  hits,
};
console.log(result);
writeFileSync("data/rcA-road.json", JSON.stringify({ result, examples }));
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
