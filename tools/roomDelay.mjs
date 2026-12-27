// Delay received snapshots and drop every fifth update at the application boundary.
import WS from "ws";
import assert from "node:assert/strict";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
async function join(invite = "") {
  const s = new WS("ws://127.0.0.1:4182/meet", {
    origin: "http://127.0.0.1:4182",
  });
  await once(s, "open");
  s.send(JSON.stringify([invite, "Test", "cycle"]));
  const [hello] = await once(s, "message");
  return { s, ...JSON.parse(hello) };
}
const a = await join(),
  b = await join(a.key);
try {
  let received = 0,
    dropped = 0,
    last = -1;
  const sent = [],
    delays = [];
  b.s.on("message", (packet) => {
    if (++received % 5 === 0) {
      dropped++;
      return;
    }
    const row = JSON.parse(packet).find((r) => r[0] === a.id);
    const seq = Math.round((row[4] - a.spawn[1]) * 10);
    if (!sent[seq]) return;
    setTimeout(() => {
      if (seq > last) {
        delays.push(performance.now() - sent[seq]);
        last = seq;
      }
    }, 120);
  });
  for (let i = 0; i < 36; i++) {
    sent.push(performance.now());
    a.s.send(
      JSON.stringify([
        "cycle",
        a.spawn[0],
        a.spawn[1] + i * 0.1,
        a.spawn[2],
        0,
        0,
      ]),
    );
    await sleep(100);
  }
  await sleep(500);
  assert(last === 35 && dropped >= 5);
  delays.sort((a, b) => a - b);
  console.log({
    received,
    dropped,
    last,
    medianMs: delays[Math.floor(delays.length / 2)],
  });
} finally {
  a.s.close();
  b.s.close();
}
