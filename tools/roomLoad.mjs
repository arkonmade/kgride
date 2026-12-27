import WebSocket from "ws";
import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
function connect() {
  return new Promise((resolve) => {
    const s = new WebSocket("ws://127.0.0.1:4182/meet", {
      origin: "http://127.0.0.1:4182",
    });
    s.once("open", () => resolve(s));
  });
}
const send = (s, v) => s.send(JSON.stringify(v));
const message = (s) =>
  new Promise((resolve) => s.once("message", (b) => resolve(JSON.parse(b))));
async function bad(packet, joined = false) {
  const s = await connect();
  if (joined) {
    send(s, ["", "Tester", "cycle"]);
    await message(s);
  }
  const closed = new Promise((ok) => s.on("close", ok));
  if (packet === null) s.send("{");
  else send(s, packet);
  assert.equal(await Promise.race([closed, sleep(900).then(() => 0)]), 1008);
}
const peers = [];
let key = "",
  count = 0,
  bytes = 0,
  out = 0;
try {
  for (let i = 0; i < 8; i++) {
    const s = await connect();
    send(s, [key, "Guest" + i, "cycle"]);
    const hello = await message(s);
    key = hello.key;
    peers.push({ s, hello });
  }
  await bad([key, "Ninth", "moto"]);
  await bad(["expired", "Guest", "cycle"]);
  await bad(["", "<b>", "cycle"]);
  await bad(["", "Rider", "truck"]);
  await bad(null);
  await bad(["cycle", 5000, 1, 0, 0, 0], true);
  await bad(["cycle", -88, 20, 0, 0, 0], true);
  await bad(["cycle", null, 20, 0, 0, 0], true);
  const burst = await connect();
  send(burst, ["", "Guest", "cycle"]);
  const { spawn } = await message(burst);
  const closed = new Promise((ok) => burst.on("close", ok));
  for (let i = 0; i < 60; i++) send(burst, ["cycle", ...spawn, 0, 0]);
  assert.equal(await closed, 1008);
  for (const { s } of peers)
    s.on("message", (b) => {
      assert.equal(JSON.parse(b).length, 8);
      count++;
      bytes += b.length;
    });
  const t = Date.now();
  for (let i = 0; i < 110; i++) {
    for (const { s, hello } of peers) {
      const [x, z, yaw] = hello.spawn;
      const payload = JSON.stringify([
        "cycle",
        +x.toFixed(3),
        +(z + i * 0.12).toFixed(3),
        +yaw.toFixed(3),
        0,
        0,
      ]);
      out += payload.length;
      s.send(payload);
    }
    await sleep(100);
  }
  const seconds = (Date.now() - t) / 1000;
  console.log({
    seconds,
    hz: count / 8 / seconds,
    downBytes: bytes / 8 / seconds,
    upBytes: out / 8 / seconds,
  });
  assert(count > 720);
} finally {
  for (const { s } of peers) {
    s.removeAllListeners("message");
    s.close();
  }
}
