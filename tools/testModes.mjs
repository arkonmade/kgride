import assert from "node:assert/strict";
import { Match } from "./match.mjs";
import { map, standard, course } from "./courses.mjs";
import { command, entry, validView } from "../src/protocol.ts";
assert(!command(["finish", 0]));
assert(!command(["course", -1, 0]));
assert(!entry(["", "X", "car", false, "constructor"]));
assert(!course(standard.a, standard.a, "fixed"));
const spawns = Array.from({ length: 8 }, (_, i) => [-130, 22 - i * 2, Math.PI]);
for (const mode of ["trial", "open", "fixed", "circuit", "chase"]) {
  const g = new Match(spawns, 0, mode);
  const a = g.connect({}, 1, "Amy", "cycle", null, 0),
    b = g.connect({}, 2, "Ben", "cycle", null, 0);
  assert.equal(!!b, mode !== "trial");
  if (g.track) {
    const { a: i, b: j } = g.track;
    assert(!g.act(a, ["course", i, i], 0));
    assert(g.error);
    if (b) assert(!g.act(b, ["course", i, j], 0));
    assert(g.act(a, ["course", i, j], 0));
    assert(!g.error);
  }
  for (const p of g.players) assert(g.act(p, ["ready"], 0));
  assert(g.act(a, ["start"], 0));
  assert(!g.act(a, ["course", 1, 2], 0));
  assert(g.act(a, ["drive", 1, 1, 0, 0], 500));
  g.tick(2800);
  assert.equal(a.pose.distance, 0);
  g.tick(3000);
  assert(validView(g.view(a, 3000), 1));
  if (mode === "chase") {
    assert.equal(g.view(b, 3000).visible.length, 1);
    g.tick(11000);
    assert.equal(g.view(b, 11000).visible.length, 2);
    assert.equal(g.view(b, 11000).clue, undefined);
    for (let i = 1; i <= 30 && g.live; i++) {
      const t = 11000 + i * 100;
      g.act(b, ["drive", i, 1, 0, 0], t);
      g.tick(t);
    }
    assert.equal(g.captor, b.id);
  } else {
    let now = 3000;
    const gates = g.track.gates;
    if (gates.length > 1) {
      const [x, z] = gates.at(-1);
      const before = { ...a.pose };
      Object.assign(a.pose, { x, z });
      g.tick((now += 100));
      assert.equal(a.gate, 0);
      a.pose = before;
    }
    if (mode === "trial") {
      for (let i = 2; i < 1000 && g.live; i++) {
        const [x, z] = gates[a.gate];
        const yaw = Math.atan2(a.pose.x - x, a.pose.z - z);
        const d = Math.atan2(
          Math.sin(yaw - a.pose.yaw),
          Math.cos(yaw - a.pose.yaw),
        );
        now += 50;
        g.act(
          a,
          ["drive", i, 1, 0, Math.abs(d) < 0.06 ? 0 : Math.sign(d)],
          now,
        );
        g.tick(now);
      }
      assert(a.time > 0);
      console.log("simulated control-only time", a.time);
    } else {
      for (let lap = 0; lap < g.track.laps; lap++) {
        for (const [x, z] of gates) {
          for (const p of g.players) Object.assign(p.pose, { x, z });
          g.tick((now += 100));
        }
        if (lap + 1 < g.track.laps) assert(g.live);
      }
      assert.equal(a.time, b.time);
    }
    assert.equal(a.points, 100);
  }
  assert.equal(g.phase, "Results");
  console.log(mode, "passed");
}
console.log(map.points.length, "map nodes");
