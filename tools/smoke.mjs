import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
mkdirSync("data", { recursive: true });
import assert from "node:assert/strict";
const stage = process.argv[2] ?? "current";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 980, height: 600 },
      hasTouch: mobile,
    });
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e);
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.goto("http://127.0.0.1:5173/");
    await p.waitForSelector("canvas:not(#map)");
    await p.locator("#land").click();
    await p.waitForSelector("body[data-mode=riding]");
    await p.waitForTimeout(2500);
    assert.deepEqual(errors, []);
    const metrics = await p.evaluate(async () => {
      const start = performance.now();
      let frames = 0;
      while (performance.now() - start < 4000) {
        await new Promise(requestAnimationFrame);
        frames++;
      }
      return {
        fps: +((frames * 1000) / (performance.now() - start)).toFixed(2),
        bytes: performance
          .getEntriesByType("resource")
          .filter(
            (e) => e.name.includes("/world/") || e.name.includes("/city/"),
          )
          .reduce((sum, e) => sum + e.encodedBodySize, 0),
      };
    });
    console.log(stage, mobile, metrics);
    await p.screenshot({
      path: "data/" + stage + "-" + (mobile ? "mobile" : "desktop") + ".png",
    });
    const cdp = await p.context().newCDPSession(p);
    async function press(key) {
      const box = await p.locator("[data-key=" + key + "]").boundingBox();
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: box.x + 15, y: box.y + 15 }],
      });
    }
    const release = () =>
      cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    if (mobile) await press("ArrowUp");
    else await p.keyboard.down("w");
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#speed").textContent) > 2,
      null,
      { timeout: 15000 },
    );
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#stats").textContent) >= 3,
    );
    console.log(mobile, await p.locator("#hud").innerText());
    await p.keyboard.up("w");
    if (mobile) {
      await release();
      await press("ArrowDown");
    } else await p.keyboard.down("s");
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#speed").textContent) === 0,
    );
    if (mobile) await release();
    const heading = await p.locator("#hud").getAttribute("data-heading");
    if (mobile) await press("ArrowLeft");
    else await p.keyboard.down("a");
    await p.waitForFunction(
      (h) => document.querySelector("#hud").dataset.heading !== h,
      heading,
    );
    if (mobile) await release();
    else await p.keyboard.up("a");
    await p.locator("#reset").click();
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#stats").textContent) === 0,
    );
    assert.equal(await p.locator("#street").innerText(), "Remera");
    assert.match(await p.locator("#place").innerText(), /BK Arena/);
    assert.equal(await p.getAttribute("#perspective", "aria-pressed"), "true");
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
