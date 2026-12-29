import assert from "node:assert/strict";
import { Match } from "./match.mjs";
for (const vehicle of ["cycle", "moto", "car"]) {
  const game = new Match(
    [
      [-130, 22, 3],
      [-130, 12, 3],
    ],
    0,
    "circuit",
  );
  const players = [1, 2].map((id) =>
    game.connect({}, id, "Driver" + id, vehicle, null, 0),
  );
  for (const p of players) game.act(p, ["ready"], 0);
  game.act(players[0], ["start"], 0);
  game.tick(3000);
  const gates = game.track.gates;
  let stuck = 0;
  for (let i = 1; i < 12000 && game.live; i++) {
    const now = 3000 + 50 * i;
    for (const p of players) {
      const [x, z] = gates[p.gate % gates.length];
      const yaw = Math.atan2(p.pose.x - x, p.pose.z - z);
      const d = Math.atan2(
        Math.sin(yaw - p.pose.yaw),
        Math.cos(yaw - p.pose.yaw),
      );
      game.act(
        p,
        [
          "drive",
          i,
          +(p.pose.speed < 5 && Math.abs(d) < 0.8),
          +(p.pose.speed > 6 || Math.abs(d) > 0.8),
          Math.abs(d) < 0.06 ? 0 : Math.sign(d),
        ],
        now,
      );
    }
    game.tick(now);
    stuck = players[0].obstacle ? stuck + 1 : 0;
    if (stuck > 60) break;
  }
  const p = players[0];
  assert.equal(game.phase, "Results");
  assert.equal(p.gate, 2 * gates.length);
  assert(p.time > 0);
  assert.equal(p.time, players[1].time);
  console.log(vehicle, p.gate, p.time, p.obstacle, p.pose.x, p.pose.z);
}
