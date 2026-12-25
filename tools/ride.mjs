import { chromium } from "playwright-core";
import assert from "node:assert/strict";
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
  async function settled() {
    await p.waitForFunction(() => window.rideTest?.stats().ready);
    await p.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r(true))),
        ),
    );
    return p.evaluate(() => window.rideTest.stats());
  }
  console.log("spawn", await settled());
  const samples = [];
  for (let i = 0; i < 5; i++) {
    for (const [x, z] of [
      [560, -460],
      [-135, -14],
    ]) {
      await p.evaluate(([x, z]) => window.rideTest.visit(x, z), [x, z]);
      const state = await settled();
      assert(state.count <= 25);
      if (z === -14) samples.push([state.geometries, state.textures]);
    }
  }
  console.log("return counts", samples);
  assert(
    samples.at(-1)[0] <= samples[1][0] + 2 &&
      samples.at(-1)[1] <= samples[1][1] + 1,
  );
  const start = performance.now();
  await p.evaluate(() => {
    window.timings = [];
    let prev = performance.now();
    requestAnimationFrame(function frame(now) {
      window.timings.push(now - prev);
      prev = now;
      requestAnimationFrame(frame);
    });
  });
  await p.keyboard.down("w");
  await p.waitForFunction(() => window.rideTest.stats().distance >= 46, null, {
    timeout: 90000,
  });
  await p.keyboard.up("w");
  const ms = performance.now() - start;
  const frames = await p.evaluate(() => window.timings);
  frames.sort((a, b) => a - b);
  console.log(
    "moving",
    frames.length,
    "frames",
    Math.round(ms),
    "ms",
    frames[Math.floor(frames.length * 0.95)],
    "p95 ms",
  );
  const end = await settled();
  console.log("ride", end);
  assert.equal(end.center, "-1_0");
  await p.screenshot({ path: "data/ride.png" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
