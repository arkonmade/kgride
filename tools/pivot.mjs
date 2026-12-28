import { mkdirSync } from "node:fs";
mkdirSync("data", { recursive: true });
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const label = process.argv[2] || "after";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const mobile of [false, true]) {
    const p = await b.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 980, height: 600 },
      hasTouch: mobile,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    for (const pass of process.argv.includes("--reload")
      ? ["cold", "warm"]
      : [""]) {
      if (pass === "warm") await p.reload();
      else await p.goto("http://127.0.0.1:5173/?bench");
      await p.waitForFunction(() => window.rideTest?.stats().ready, null, {
        timeout: 90000,
      });
      const ready = await p.evaluate(() => performance.now());
      const phases = await p.evaluate(() => {
        const r = performance.getEntriesByType("resource");
        const end = (part) =>
          Math.max(
            0,
            ...r.filter((x) => x.name.includes(part)).map((x) => x.responseEnd),
          );
        return {
          bootstrap: end("bootstrap.bin"),
          lastJson: end(".json"),
          lastBinary: end(".bin"),
        };
      });
      console.log("resource completion ms", phases);
      await p.keyboard.down("w");
      const a = await p.evaluate(async () => {
        let t = performance.now(),
          ms = [];
        while (ms.length < 80) {
          await new Promise(requestAnimationFrame);
          const n = performance.now();
          ms.push(n - t);
          t = n;
        }
        ms.sort((a, b) => a - b);
        const { calls, triangles, distance, tileP95, geometries, textures } =
          rideTest.stats();
        return {
          frames: [ms[39], ms[75], ms[79]],
          calls,
          triangles,
          distance,
          tileP95,
          geometries,
          textures,
          heap: performance.memory?.usedJSHeapSize,
        };
      });
      await p.keyboard.up("w");
      console.log(label, mobile, ready, a, errors);
      writeFileSync(
        "data/pivot-" + label + pass + mobile + ".json",
        JSON.stringify({ ready, ...a, errors }),
      );
      assert(a.distance > 0 && !errors.length);
    }
    await p.close();
  }
} finally {
  await b.close();
}
