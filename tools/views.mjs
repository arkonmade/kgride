import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("data", { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://127.0.0.1:5173/?bench");
  await page.waitForFunction(() => window.rideTest?.stats().ready);
  for (const [name, x, z] of [
    ["spawn", -129.55, 22.365],
    ["bend", -117.62, 69.12],
    ["ridge", -101.8, -208.02],
  ]) {
    await page.evaluate(([x, z]) => window.rideTest.visit(x, z), [x, z]);
    await page.waitForFunction(() => window.rideTest.stats().ready);
    await page.waitForTimeout(2200);
    const stats = await page.evaluate(() => window.rideTest.stats());
    console.log(name, stats);
    await page.screenshot({
      path: "data/" + process.argv[2] + "-" + name + ".png",
    });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
