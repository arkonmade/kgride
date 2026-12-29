import WS from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const origin = "http://127.0.0.1:4183";
async function join(entry) {
  const ws = new WS(origin.replace("http", "ws") + "/meet", { origin });
  await once(ws, "open");
  ws.send(JSON.stringify(entry));
  const hello = JSON.parse((await once(ws, "message"))[0]);
  const player = { ws, hello, send: (m) => ws.send(JSON.stringify(m)) };
  ws.on("message", (data) => {
    player.v = JSON.parse(data).match;
  });
  return player;
}
async function play(mode) {
  const a = await join(["", "Alpha", "cycle", false, mode]);
  const b = await join([a.hello.key, "Beta", "cycle"]);
  try {
    await wait(300);
    if (mode === "fixed") {
      const { a: i, b: j } = a.v.race;
      a.send(["course", j, i]);
      await wait(300);
      assert.equal(b.v.race.a, j);
    }
    for (const p of [a, b]) p.send(["ready"]);
    await wait(400);
    a.send(["start"]);
    await wait(mode === "chase" ? 11600 : 3550);
    assert.equal(a.v.phase, "Searching");
    assert.equal(b.v.visible.length, 2);
    if (mode === "chase" || mode === "circuit") return;
    for (let seq = 1; seq <= 400 && a.v.phase !== "Results"; seq++) {
      for (const p of [a, b]) {
        const v = p.v,
          gate = v.race.gates[v.race.gate];
        if (!gate) continue;
        const [, , , x, z, yaw] = v.visible.find((q) => q[0] === p.hello.id);
        const angle = Math.atan2(x - gate[0], z - gate[1]) - yaw;
        const d = Math.atan2(Math.sin(angle), Math.cos(angle));
        p.send(["drive", seq, 1, 0, Math.abs(d) < 0.09 ? 0 : Math.sign(d)]);
      }
      await wait(87);
    }
    console.log(mode, a.v.phase, a.v.members);
    assert.equal(a.v.phase, "Results");
    assert(a.v.members.every((m) => m.time > 0));
  } finally {
    a.ws.close();
    b.ws.close();
  }
}
await Promise.all(["fixed", "open", "chase", "circuit"].map(play));
console.log("All four live rooms passed");
