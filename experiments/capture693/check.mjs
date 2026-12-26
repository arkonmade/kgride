import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const out = "data/capture693/";
try {
  const results = [];
  for (const test of ["original", "small", "building", "facade"]) {
    const p = await b.newPage({ viewport: { width: 1100, height: 720 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 200));
    });
    await p.goto(
      "http://127.0.0.1:5173/experiments/capture693/" +
        (test === "building"
          ? ""
          : test === "facade"
            ? "?facade"
            : "?chicago=" + test),
    );
    await p.waitForFunction(
      () =>
        document.body.dataset.lod?.endsWith(".glb") &&
        !document.body.dataset.lod.startsWith("coarse"),
    );

    const ready = await p.evaluate(() => performance.now());
    const stats = await p.evaluate(async () => {
      const times = [],
        s = performance.now();
      let last;
      await new Promise((done) =>
        requestAnimationFrame(function tick(t) {
          if (last) times.push(t - last);
          last = t;
          if (t - s < 5000) requestAnimationFrame(tick);
          else done();
        }),
      );
      times.sort((a, b) => a - b);
      return {
        ...window.study(),
        frames: [0.5, 0.95, 0.99].map(
          (q) => +times[Math.ceil(times.length * q) - 1].toFixed(2),
        ),
        bytes: performance
          .getEntriesByType("resource")
          .reduce((s, r) => s + r.transferSize, 0),
      };
    });
    console.log(test, ready, stats);
    results.push({ test, ready, ...stats });
    await p.screenshot({ path: out + test + ".png" });
    await p.keyboard.down("d");
    await p.waitForTimeout(1900);
    await p.keyboard.up("d");
    assert.equal((await p.evaluate(() => window.study())).position[0], 0.8);
    await p.screenshot({ path: out + test + "-side.png" });
    if (test === "building")
      console.log(
        await p.evaluate(async () =>
          (await import("/experiments/capture693/registry.test.ts")).verify(),
        ),
      );
    await p.click("#mode");
    await p.screenshot({ path: out + test + "-wire.png" });
    assert.deepEqual(errors, []);
    await p.close();
  }
  writeFileSync(out + "results.json", JSON.stringify(results));
} finally {
  await b.close();
}
