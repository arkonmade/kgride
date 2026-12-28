import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const touch of [false, true]) {
    const p = await browser.newPage({
      viewport: touch
        ? { width: 390, height: 844 }
        : { width: 1080, height: 720 },
      hasTouch: touch,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(45000);
    await p.goto("http://127.0.0.1:4182/");
    await p.waitForSelector("#land:enabled");
    await p.getByText(/Change ride/).click();
    await p.screenshot({ path: "data/car-garage-" + touch + ".png" });
    await p.click("#pick-car");
    await p.click("#land");
    await p.waitForSelector("body[data-mode=riding][data-vehicle=car]");
    await p.screenshot({ path: "data/car-driver-" + touch + ".png" });
    await p.click("#perspective");
    const cdp = await p.context().newCDPSession(p);
    const drive = async (down) => {
      if (!touch) return down ? p.keyboard.down("w") : p.keyboard.up("w");
      const box = await p.locator('[data-key="ArrowUp"]').boundingBox();
      await cdp.send("Input.dispatchTouchEvent", {
        type: down ? "touchStart" : "touchEnd",
        touchPoints: down ? [{ x: box.x + 10, y: box.y + 10 }] : [],
      });
    };
    await drive(true);
    await p.waitForFunction(
      () => +document.querySelector("#speed").textContent >= 12,
    );
    await drive(false);
    await p.screenshot({ path: "data/car-chase-" + touch + ".png" });
    const frames = await p.evaluate(
      () =>
        new Promise((resolve) => {
          let last = performance.now(),
            f = [];
          function tick(t) {
            if (t > last) f.push(t - last);
            last = t;
            if (f.length === 100) resolve(f.sort((a, b) => a - b));
            else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }),
    );
    console.log({ touch, p50: frames[49], p95: frames[94], errors });
    assert.deepEqual(errors, []);
    await p.close();
  }
} finally {
  await browser.close();
}
