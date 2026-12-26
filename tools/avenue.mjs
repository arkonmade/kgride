import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const route = new Map();
for (let i = -2; i <= 1; i++)
  for (let j = -2; j <= 1; j++) {
    const tile = JSON.parse(
      readFileSync("public/world/" + i + "_" + j + ".json", "utf8"),
    );
    for (const [a, b, c, d, , name] of tile.roads)
      if (name === "KG 2 Avenue" && d > b) {
        route.set(b, a);
        route.set(d, c);
      }
  }
const path = [...route].sort(([a], [b]) => a - b);
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 600 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:5173/?bench");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  await p.evaluate(() => window.rideTest.visit(42.03, -376.84));
  await p.waitForFunction(() => window.rideTest.stats().ready);
  const result = await p.evaluate(
    (path) =>
      new Promise((resolve) => {
        const start = performance.now(),
          frames = [],
          tiles = new Set();
        let i = 1,
          last = start,
          active = "",
          previous = 0,
          stalled = start;
        const key = (code, down) =>
          window.dispatchEvent(
            new KeyboardEvent(down ? "keydown" : "keyup", { code }),
          );
        function frame(now) {
          const { x, z, distance, center } = window.rideTest.stats();
          tiles.add(center);
          frames.push(now - last);
          last = now;
          if (distance > previous + 0.1) {
            stalled = now;
            previous = distance;
          }
          while (
            i < path.length &&
            Math.hypot(path[i][1] - x, path[i][0] - z) < 9
          )
            i++;
          if (
            i === path.length ||
            now - stalled > 6000 ||
            now - start > 180000
          ) {
            key("KeyW", false);
            key("KeyS", true);
            frames.sort((a, b) => a - b);
            resolve({
              x,
              z,
              distance,
              tiles: [...tiles],
              frames: frames.length,
              ms: now - start,
              p95: frames[Math.floor(frames.length * 0.95)],
              finished: i === path.length,
            });
            return;
          }
          const angle =
            Math.atan2(path[i][1] - x, z - path[i][0]) -
            (Number(document.querySelector("#hud").dataset.heading) * Math.PI) /
              180;
          const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
          const turn =
            Math.abs(delta) < 0.045 ? "" : delta > 0 ? "KeyD" : "KeyA";
          if (turn !== active) {
            if (active) key(active, false);
            if (turn) key(turn, true);
            active = turn;
          }
          if (Math.abs(delta) < 0.22) key("KeyW", true);
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }),
    path,
  );
  console.log(result);
  await p.screenshot({ path: "data/avenue.png" });
  assert.deepEqual(errors, []);
  // The old end point is on access=no way 554690139. Ride the original
  // input path and verify the bicycle actually stops at the closure.
  const closure = JSON.parse(readFileSync("public/city/access.json"))[
    "554690139"
  ];
  if (closure) {
    const [a, b, c, d] = closure[0];
    assert(
      !result.finished && result.distance > 980 && result.tiles.length >= 6,
    );
    assert(Math.hypot(result.x - a, result.z - b) < 5);
    const end = await p.evaluate(() => window.rideTest.stats());
    assert.equal(end.speed, 0);
    assert(end.ready && end.errors === 0);
    assert((result.x - a) * (c - a) + (result.z - b) * (d - b) > 0);
    console.log("Reached mapped KG 2 access restriction", a, b);
  } else assert(result.finished && result.distance > 800);
} finally {
  await browser.close();
}
