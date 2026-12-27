import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5173/?bench");
  await page.waitForFunction(() => window.rideTest?.stats().ready);
  await page.tap("#pause");
  await page.getByText(/Switch ride/).tap();
  await page.tap("#pick-moto");
  await page.tap("#resume");
  await page.tap("#perspective");
  const box = await page.locator("[data-key=ArrowUp]").boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: box.x + 10, y: box.y + 10 }],
  });
  await page.waitForFunction(() => rideTest.stats().speed > 2);
  const result = await page.evaluate(async () => {
    const times = [];
    let last = performance.now();
    for (let i = 0; i < 100; i++) {
      await new Promise(requestAnimationFrame);
      const n = performance.now();
      times.push(n - last);
      last = n;
    }
    times.sort((a, b) => a - b);
    const { calls, triangles, speed, third, vehicle, distance } =
      rideTest.stats();
    return {
      calls,
      triangles,
      speed,
      third,
      vehicle,
      distance,
      frames: [times[49], times[94], times[98]],
    };
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  console.log(result);
  assert(result.third && result.vehicle === "moto" && result.distance > 1);
  await page.screenshot({ path: "data/pivot-touch.png" });
  await page.tap("#perspective");
  const after = await page.evaluate(() => rideTest.stats());
  assert(!after.third && after.distance >= result.distance && after.speed > 0);
  await page.tap("#pause");
  await page.getByText("Stop to switch rides").waitFor();
  assert(await page.getByText("Stop to switch rides").isDisabled());
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
