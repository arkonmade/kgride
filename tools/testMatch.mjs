import assert from "node:assert/strict";
import { Match } from "./match.mjs";
import { blocked, contact, move } from "./arena.mjs";
import { rules as R } from "../src/protocol.ts";
const g = new Match(
  Array.from({ length: 8 }, (_, i) => [-130, 12 - 2 * i, Math.PI]),
  0,
);
const join = (i) => g.connect({}, i, "p" + i, "cycle", null, 0);
const a = join(1);
assert(!g.act(a, ["start"], 0));
const b = join(2);
function begin(now) {
  for (const p of g.players) assert(g.act(p, ["ready"], now));
  assert(!g.act(b, ["start"], now));
  assert(g.act(a, ["start"], now));
}
begin(0);
const first = g.round;
assert.equal(g.hider, 1);
for (const cmd of [
  ["start"],
  ["return"],
  ["win"],
  ["points", 500],
  ["time", 9],
  ["role", "Hider"],
  ["cycle", 0, 0, 0, 0, 0],
  ["drive", 1, Infinity, 0, 0],
  ["bike", "moto"],
  ["lobby"],
  ["capture"],
])
  assert(!g.act(a, cmd, 0));
g.tick(3000);
const before = b.pose.z;
for (let i = 1; i <= 12; i++) {
  for (const p of [a, b])
    assert(g.act(p, ["drive", i, 1, 0, 0], 3000 + i * 100));
  g.tick(3000 + i * 100);
}
assert.equal(b.pose.z, before);
assert(a.pose.distance > 1);
assert(!g.act(a, ["drive", 1, 0, 0, 0], 4500));
assert.equal(g.view(b, 4500).visible.length, 1);
a.obstacle = "Wall or fence";
assert.equal(g.view(a, 4500).obstacle, "Wall or fence");
assert.equal(g.view(b, 4500).obstacle, undefined);
a.obstacle = undefined;
assert(!join(3));
g.tick(48000);
assert(g.view(b, 48000).clue);
assert(!g.view(a, 48000).clue);
assert.equal(g.view(b, 48000).visible.length, 2);
a.input = b.input = ["drive", 13, 0, 1, 0];
a.pose.speed = 0;
b.pose.distance = 2;
const hold = (time, n) => {
  for (let i = 1; i <= n; i++) {
    a.last = b.last = time + i * 100;
    g.tick(a.last);
  }
};
hold(48000, 21);
assert.equal(b.hold, 0);
b.pose = { ...a.pose, z: a.pose.z - 2, distance: 2 };
hold(50100, 10);
assert(b.hold > 0);
b.pose.z -= 10;
hold(51100, 1);
assert.equal(b.hold, 0);
b.pose.z = a.pose.z - 2;
hold(51200, 21);
assert.equal(g.captor, b.id);
assert.equal(b.points, 100);
g.finish(0, 55000);
assert.equal(b.points, 100);
begin(56000);
assert.notEqual(g.round, first);
assert.equal(g.hider, 2);
assert.equal(b.points, 0);
assert(!g.clue);
g.tick(59000);
g.tick(104000);
g.act(b, ["drive", 50, 0, 0, 1], 103999);
b.last = 404000;
g.tick(404000);
assert.equal(b.points, 100);
assert.equal(a.points, 0);
begin(405000);
g.drop(a, 405010);
g.tick(405200);
assert(g.paused);
assert.equal(g.host, b.id);
assert.equal(g.connect({}, 7, "other", "cycle", a.token, 406000), a);
assert(!g.connect({}, 8, "other", "cycle", a.token, 406100));
g.drop(a, 406200);
g.tick(422000);
assert.equal(g.phase, "Cancelled");
assert.equal(b.points, 0);
g.drop(b, 422000, true);
g.tick(422001);
assert.equal(g.players.length, 0);
let wall;
for (let x = -180; x < 0 && !wall; x++)
  for (let z = -70; z < 80; z++) {
    const u = { x, z },
      v = { x: x + 4, z };
    if (!blocked(x, z) && !blocked(v.x, z) && contact(u, v) === Infinity) {
      wall = [u, v];
      break;
    }
  }
assert(wall);
const obstruction = new Match(
  Array.from({ length: 8 }, () => [-130, 12, 0]),
  0,
);
const pair = [1, 2].map((id) =>
  obstruction.connect({}, id, "R" + id, "cycle", null, 0),
);
for (const p of pair) obstruction.act(p, ["ready"], 0);
obstruction.act(pair[0], ["start"], 0);
obstruction.tick(3000);
pair.forEach((p, i) => Object.assign(p.pose, wall[i], { distance: 2 }));
for (let n = 48000; n < 51100; n += 100) {
  for (const p of pair) p.last = n;
  obstruction.tick(n);
  assert.equal(obstruction.view(pair[1], n).visible.length, 1);
  assert.equal(obstruction.view(pair[0], n).visible.length, 1);
  assert.equal(pair[1].hold, 0);
}
console.log("obstruction", wall);
const rider = {
  bike: "moto",
  pose: { ...a.pose, x: 499.99, z: 0, yaw: -Math.PI / 2, speed: 25 },
  input: ["drive", 1, 1, 0, 0],
  last: 1,
};
move(rider, 0.1, 1);
assert.equal(rider.obstacle, "Arena edge");
assert(rider.pose.x < 500 && rider.pose.speed === 0);
console.log("match checks passed");
