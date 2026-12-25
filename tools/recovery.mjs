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
  let attempts = 0;
  await p.route("**/world/-1_0.json", (route) => {
    attempts++;
    if (attempts === 1)
      return route.fulfill({ status: 503, body: "Test outage" });
    if (attempts === 2)
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: '{"relief":[]}',
      });
    return route.continue();
  });
  await p.goto("http://127.0.0.1:5173/?bench&perf");
  await p.waitForFunction(() => window.rideTest?.stats().errors >= 1);
  await p.keyboard.down("w");
  await p.waitForFunction(() => window.rideTest.stats().errors === 2);
  const blocked = await p.evaluate(() => window.rideTest.stats());
  assert.equal(blocked.distance, 0);
  assert.equal(blocked.ready, false);
  assert.equal(blocked.retrying, 1);
  await p.waitForFunction(
    () => window.rideTest.stats().ready && window.rideTest.stats().distance > 3,
  );
  await p.keyboard.up("w");
  const end = await p.evaluate(() => window.rideTest.stats());
  assert.equal(attempts, 3);
  assert.equal(end.errors, 2);
  assert.equal(end.retrying, 0);
  assert.equal(end.count, 25);
  assert.match(await p.locator("pre").innerText(), /triangles/);
  await p.screenshot({ path: "data/perf22.png" });
  await p.keyboard.press("p");
  assert(await p.locator("pre").isHidden());
  assert.deepEqual(errors, []);
  console.log("Recovered from HTTP 503 and invalid tile", end);
} finally {
  await browser.close();
}
