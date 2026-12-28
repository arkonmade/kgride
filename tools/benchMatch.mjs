import { Match } from "./match.mjs";
import { rules } from "../src/protocol.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const road = JSON.parse(readFileSync("public/world/-1_0.json")).roads;
const starts = Array.from({ length: 8 }, (_, i) => {
  const z = 20 - 2 * i;
  const [x, y, u, v] = road.find(
    (r) => r[5] === "KG 2 Avenue" && r[1] <= z && r[3] >= z,
  );
  return [
    x + ((u - x) * (z - y)) / (v - y) - 1.14,
    z,
    Math.atan2(u - x, v - y) - Math.PI,
  ];
});
const vehicle = process.argv.includes("--car") ? "car" : "moto";
for (const n of [2, 8, 2, 8]) {
  const g = new Match(starts, 0);
  const ps = Array.from({ length: n }, (_, i) =>
    g.connect({}, i + 1, "Rider" + i, vehicle, null, 0),
  );
  for (const p of ps) g.act(p, ["ready"], 0);
  g.act(ps[0], ["start"], 0);
  g.tick(rules.count);
  const sim = [],
    snap = [],
    bytes = [];
  for (let i = 1; i <= 500; i++) {
    const now = rules.count + rules.hide + 100 * i;
    for (const p of ps) g.act(p, ["drive", i, 0, 0, i % 2 ? 1 : -1], now);
    const t = performance.now();
    g.tick(now);
    const a = performance.now();
    let size = 0;
    for (const p of ps) size += JSON.stringify(g.view(p, now)).length;
    sim.push(a - t);
    snap.push(performance.now() - a);
    bytes.push(size / n);
  }
  const p95 = (arr) => arr.sort((a, b) => a - b)[474];
  console.log({
    vehicle,
    n,
    sim: p95(sim),
    serialize: p95(snap),
    payload: p95(bytes),
  });
  assert.equal(g.phase, "Searching");
  ps[1].pose.distance = 3;
  if (n === 8) ps[2].pose.distance = 12;
  g.finish(ps[1].id, 98000);
  assert.equal(ps[1].points, 100);
  if (n === 8) {
    assert.equal(ps[2].points, 25);
    assert.equal(ps[3].points, 0);
  }
}
