import { execFileSync } from "node:child_process";
import { stripTypeScriptTypes } from "node:module";
const prior = process.argv.includes("prior");
const before = prior || process.argv.includes("before");
async function load(file) {
  if (!before) return import("../src/" + file + ".ts");
  const source = execFileSync(
    "git",
    ["show", (prior ? "7b4b25a" : "f312c4b") + ":src/" + file + ".ts"],
    {
      encoding: "utf8",
    },
  );
  const js = stripTypeScriptTypes(source).replace(
    '"three"',
    JSON.stringify(import.meta.resolve("three")),
  );
  return import(
    "data:text/javascript;base64," + Buffer.from(js).toString("base64")
  );
}
const { advance } = await load("handling");
const { vehicles } = await load("vehicles");
import assert from "node:assert/strict";
for (const d of Object.values(vehicles))
  for (const fps of [30, 60]) {
    const start = (speed = 0) => ({
      x: 0,
      z: 0,
      yaw: 0,
      speed,
      distance: 0,
      steering: 0,
      lean: 0,
    });
    let p = start();
    function tick(keys, grade = 0, wall = false) {
      p = advance(
        p,
        d,
        1 / fps,
        (_, k) => +keys.includes(k.slice(-1)),
        (_, z) => -grade * z,
        (_, z) => wall && z < -2,
      );
    }
    function turn(v) {
      p = start(v);
      let half = 0,
        response = 0,
        radius = 0;
      for (let i = 1; i <= fps * 15; i++) {
        p.speed = v;
        tick("A");
        if (!response && p.steering >= 0.5) response = i / fps;
        if (!half && p.yaw >= Math.PI / 2) half = i / fps;
        if (p.yaw >= Math.PI) {
          radius = Math.abs(p.x) / 2;
          return [radius, half, i / fps, response];
        }
      }
      throw Error("turn timeout");
    }
    function stop(g) {
      p = start(10);
      for (let i = 0; i < fps * 5 && p.speed; i++) tick("WS", g);
      assert.equal(p.speed, 0);
      return p.distance;
    }
    let launch = 0;
    while (p.speed < 10 && launch < fps * 12) {
      tick("W");
      launch++;
    }
    console.log("0-10 m/s", launch / fps);
    const low = turn(2),
      road = turn(10),
      braking = [stop(0), stop(-0.1)];
    p = start();
    for (let i = 0; i < fps * 10; i++) tick("W");
    const speed = p.speed;
    p = start(5);
    for (let i = 0; i < fps; i++) tick("W", 0, true);
    assert(p.z >= -2);
    let recovery = 0;
    for (let i = 1; i <= fps * 8; i++) {
      // A full-width car needs space to rotate. Include reverse in the timed escape.
      tick(d.id === "car" && i <= fps * 0.55 ? "WS" : "WA", 0, true);
      if (p.speed > 1) {
        recovery = i / fps;
        break;
      }
    }
    let limit = 0;
    for (let v = 1; v <= d.max; v++) if (turn(v)[0] <= 10) limit = v;
    console.log(
      d.id,
      fps,
      ...[...low, ...road, ...braking, speed, recovery, limit].map(
        (n) => +n.toFixed(3),
      ),
    );
    if (!before) {
      assert(
        low[0] < 1.7 &&
          road[0] < 8 &&
          recovery < 2 &&
          recovery > 0 &&
          braking[1] < 6,
      );
    }
  }
