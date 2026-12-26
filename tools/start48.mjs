import { chromium } from "playwright-core";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("data", { recursive: true });
const rows = [];
for (let run = 0; run < 3; run++) {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 980, height: 600 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const t = (window.startTimes = {});
      const original = WebGL2RenderingContext.prototype.drawElements;
      WebGL2RenderingContext.prototype.drawElements = function (...args) {
        original.apply(this, args);
        if (!t.draw) {
          t.draw = performance.now();
          requestAnimationFrame(() => (t.scene = performance.now()));
        }
      };
      const observe = () => {
        const land = document.getElementById("land");
        if (!t.interaction && document.getElementById("in")?.onclick) {
          document.getElementById("right").click();
          t.interaction = performance.now();
          document.getElementById("left").click();
        }
        if (!t.ready && land && !land.disabled) t.ready = performance.now();
        if (document.body?.dataset.mode === "riding")
          t.riding = performance.now();
        else requestAnimationFrame(observe);
      };
      requestAnimationFrame(observe);
    });
    await p.goto("http://127.0.0.1:5173/");
    await p.waitForFunction(() => window.startTimes.ready);
    await p.click("#land");
    await p.waitForFunction(() => window.startTimes.riding);
    rows.push(await p.evaluate(() => window.startTimes));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
console.table(rows);
writeFileSync(
  "data/start" + (process.argv[2] || "48") + ".json",
  JSON.stringify(rows),
);
