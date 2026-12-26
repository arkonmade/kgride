import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const errors = [],
    rows = [];
  for (const port of [5191, 5173]) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 768 },
    });
    page.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e.message);
    });
    await page.goto("http://127.0.0.1:" + port + "/?bench&arena=street");
    await page.waitForFunction(() => window.rideTest?.stats().ready);
    const ready = await page.evaluate(() => performance.now());
    if (port === 5191) await page.waitForSelector("body[data-photo=ready]");
    await page.waitForTimeout(2000);
    const hide = await page.addStyleTag({
      content: "body > :not(canvas:first-child){visibility:hidden!important}",
    });
    await page.screenshot({ path: "data/geo" + port + ".png" });
    await hide.evaluate((e) => e.remove());
    const result = await page.evaluate(async () => {
      const frames = [],
        start = performance.now();
      let last;
      await new Promise((r) =>
        requestAnimationFrame(function tick(t) {
          if (last) frames.push(t - last);
          last = t;
          if (t - start < 6000) requestAnimationFrame(tick);
          else r();
        }),
      );
      frames.sort((a, b) => a - b);
      const resources = performance.getEntriesByType("resource");
      return {
        frames: [0.5, 0.95, 0.99].map(
          (q) => +frames[Math.ceil(q * frames.length) - 1].toFixed(2),
        ),
        bytes: resources.reduce((a, r) => a + r.transferSize, 0),
        photo: resources.find((r) => r.name.endsWith("bk691.jpg"))?.duration,
        ...window.rideTest.stats(),
      };
    });
    console.log(
      port,
      ready,
      result.frames,
      result.bytes,
      result.calls,
      result.triangles,
      result.photo,
    );
    rows.push({ port, ready, ...result });
    if (port === 5191) {
      await page.click("#study summary");
      await page.click("#study input[type=checkbox]");
      await page.waitForFunction(
        () => document.querySelector("#study span").textContent === "6.9 shell",
      );
      await page.click("#study input[type=checkbox]");
      await page.fill("#study form input", "-1.9441,30.0619");
      await page.click("#study button");
      await page.waitForFunction(() =>
        document.querySelector("#study output").textContent.includes("Outside"),
      );
      await page.fill("#study form input", "-1.952203,30.114803");
      await page.click("#study button");
      await page.waitForFunction(() =>
        document.querySelector("#study output").textContent.startsWith("-1.95"),
      );
      await page.click("#study summary");
      await page.evaluate(() => window.rideTest.visit(3456.99, -334.62, 2.33));
      await page.waitForTimeout(1800);
      await page.screenshot({ path: "data/geo691avenue.png" });
      await page.click("#pause");
      await page.click("#overview");
      await page.waitForSelector("#land:enabled");
      await page.click("#compact");
      await page.waitForTimeout(1400);
      await page.screenshot({ path: "data/geo691air.png" });
    }
    await page.close();
  }
  writeFileSync("data/geo691.json", JSON.stringify(rows));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
