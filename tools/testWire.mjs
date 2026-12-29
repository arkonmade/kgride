import WS from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open() {
  const port = process.argv.includes("--review") ? 4183 : 4182;
  const s = new WS("ws://127.0.0.1:" + port + "/meet", {
    origin: "http://127.0.0.1:" + port,
  });
  await once(s, "open");
  s.sendJSON = (m) => s.send(JSON.stringify(m));
  s.bytes = s.count = 0;
  s.on("message", (buf) => {
    const m = JSON.parse(buf);
    s.bytes += buf.length;
    s.count++;
    if (m.match) s.v = m.match;
    else s.hello = m;
  });
  return s;
}
async function rejected(m) {
  const s = await open();
  const done = once(s, "close");
  s.send(m);
  const [code] = await done;
  assert.equal(code, 1008);
  assert(!s.v && !s.hello);
}
async function join(m) {
  const s = await open();
  s.sendJSON(m);
  await once(s, "message");
  return s;
}
await rejected("{");
await rejected(JSON.stringify(["", "X", "unsupported"]));
await rejected(JSON.stringify(["BAD", "Q", "cycle"]));
const abuse = await join(["", "Flood", "cycle"]);
const stop = once(abuse, "close");
for (let i = 0; i < 45; i++) abuse.sendJSON(["return"]);
assert.equal((await stop)[0], 1008);
const bad = await join(["", "Bad", "cycle"]);
const kicked = once(bad, "close");
bad.sendJSON(["cycle", null, 0, 0, 0, 0]);
assert.equal((await kicked)[0], 1008);
const driver = await join(["", "Driver", "car", false, "find"]);
const passenger = await join([driver.hello.key, "Other", "car"]);
await wait(500);
assert.equal(
  passenger.v.members.find((row) => row.id === driver.hello.id)?.bike,
  "car",
);
driver.sendJSON(["ready"]);
passenger.sendJSON(["ready"]);
await wait(300);
driver.sendJSON(["start"]);
await wait(3500);
assert.equal(driver.v.phase, "Hiding");
for (let seq = 1; seq <= 8; seq++) {
  driver.sendJSON(["drive", seq, 1, 0, 0]);
  await wait(100);
}
assert(driver.v.speed > 0);
assert.equal(passenger.v.visible.length, 1);
driver.close();
passenger.close();
const a = await join(["", "Owner", "cycle", false, "find"]);
const key = a.hello.key;
let b = await join([key, "Peer", "cycle"]);
const token = b.hello.resume,
  id = b.hello.id;
await rejected(JSON.stringify([key, "Duplicate", "cycle", false, token]));
a.sendJSON(["ready"]);
b.sendJSON(["ready"]);
await wait(400);
b.sendJSON(["start"]);
await wait(250);
assert.equal(a.v.phase, "Lobby");
a.sendJSON(["start"]);
await wait(3400);
assert.equal(a.v.phase, "Hiding");
assert.equal(b.v.remaining, a.v.remaining);
const initial = b.v.visible[0];
for (const cmd of [
  ["return"],
  ["role", "Hider"],
  ["points", 9],
  ["win"],
  ["capture"],
  ["setTime", 1],
  ["locate", a.hello.id],
  ["cycle", 4, 4, 0, 0, 0],
  ["free"],
  ["bike", "moto"],
  ["lobby"],
])
  b.sendJSON(cmd);
await rejected(JSON.stringify([key, "Late", "cycle"]));
for (let i = 1; i <= 26; i++) {
  a.sendJSON(["drive", i, 1, 0, 0]);
  b.sendJSON(["drive", i, 1, 0, 0]);
  await wait(100);
  assert.deepEqual(b.v.visible, [initial]);
  assert.equal(b.v.clue, undefined);
  assert(!JSON.stringify(b.v).includes(String(a.v.visible[0][3])));
  assert.equal(b.v.members[0].metres, 0);
}
assert(a.v.speed > 0);
console.log("wire", b.bytes, b.count, b.v.phase, Object.keys(b.v));
b.close();
await once(b, "close");
await wait(250);
assert(a.v.paused);
b = await join([key, "Peer", "cycle", false, token]);
assert.equal(b.hello.id, id);
await wait(400);
assert.deepEqual(b.v.visible, [initial]);
assert(!b.v.paused);
a.sendJSON(["leave"]);
await wait(500);
assert.equal(b.v.host, id);
assert.equal(b.v.phase, "Cancelled");
assert.equal(b.v.members[0].points, 0);
b.sendJSON(["leave"]);
await wait(400);
await rejected(JSON.stringify([key, "Expired", "cycle"]));
console.log("network checks passed");
