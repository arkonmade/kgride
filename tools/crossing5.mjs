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
  await p.goto("http://127.0.0.1:5173/?bench");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  let completed = 0;
  for (const pair of [
    [1990, -176],
    [930.8, -310],
    [490, 1357],
  ]) {
    await p.evaluate(([x, z]) => rideTest.visit(x, z), pair);
    await p.waitForFunction(() => rideTest.stats().ready);
    await p
      .waitForFunction(() => rideTest.stats().activity.crossings > 0, null, {
        timeout: 48000,
      })
      .catch((error) => {
        if (error.name !== "TimeoutError") throw error;
      });
    const s = await p.evaluate(() => rideTest.stats());
    console.log(pair, s.activity);
    assert(s.errors === 0);
    completed += s.activity.crossings;
    if (completed) break;
  }
  assert.deepEqual(errors, []);
  assert(completed > 0, "No crossing completed in the sampled intervals");
} finally {
  await browser.close();
}
