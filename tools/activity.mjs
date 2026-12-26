import { chromium } from "playwright-core";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const stage = process.argv[2] || "51";
mkdirSync("data", { recursive: true });
const results = [];
for (const mode of ["off", "normal"]) {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 980, height: 600 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const cdp = await p.context().newCDPSession(p);
    await p.addInitScript(() => {
      window.tiles = [];
      addEventListener("tileTiming", (e) => tiles.push(e.detail.tile));
    });
    await p.goto("http://127.0.0.1:5173/?bench&activity=" + mode);
    await p.waitForFunction(() => window.rideTest?.stats().ready);
    await p.waitForTimeout(2500);
    const metrics = await p.evaluate(async () => {
      const values = {
        frame: [],
        cpu: [],
        entities: [],
        calls: [],
        triangles: [],
      };
      const start = performance.now();
      let last = start;
      while (last - start < 8000) {
        await new Promise(requestAnimationFrame);
        const t = performance.now(),
          s = rideTest.stats();
        values.frame.push(t - last);
        last = t;
        values.cpu.push(s.activity.cpu);
        values.entities.push(s.activity.cars + (s.activity.people || 0));
        values.calls.push(s.calls);
        values.triangles.push(s.triangles);
      }
      return { ...values, tile: tiles, state: rideTest.stats() };
    });
    const summary = {
      mode,
      heap: (await cdp.send("Runtime.getHeapUsage")).usedSize,
      over50: metrics.frame.filter((t) => t > 50).length,
      over100: metrics.frame.filter((t) => t > 100).length,
    };
    for (const [k, a] of Object.entries(metrics)) {
      if (k === "state") continue;
      a.sort((a, b) => a - b);
      summary[k] = [0.5, 0.95, 0.99].map(
        (q) => +a[Math.ceil(a.length * q) - 1].toFixed(2),
      );
    }
    console.log(summary, metrics.state.activity);
    results.push({ summary, metrics });
    await p.screenshot({ path: "data/phase" + stage + "-" + mode + ".png" });
    if (mode === "normal") {
      if (Number(stage) >= 53) {
        assert(metrics.state.activity.people > 0);
        assert(metrics.state.activity.walks > 0);
      }
      assert(metrics.state.activity.moves > 0 && summary.entities[1] > 0);
      await p.evaluate(() => {
        const recorder = new MediaRecorder(
          document.querySelector("canvas:not(#map)").captureStream(25),
          { mimeType: "video/webm;codecs=vp8" },
        );
        const parts = [];
        recorder.ondataavailable = (e) => parts.push(e.data);
        window.finish = () =>
          new Promise((resolve) => {
            recorder.onstop = () => {
              const f = new FileReader();
              f.onload = () => resolve(f.result.split(",")[1]);
              f.readAsDataURL(new Blob(parts));
            };
            recorder.stop();
          });
        recorder.start();
      });
      await p.keyboard.down("w");
      await p.waitForTimeout(6500);
      await p.keyboard.up("w");
      const data = Buffer.from(await p.evaluate(() => finish()), "base64");
      assert(data.length > 10000);
      writeFileSync("data/phase" + stage + ".webm", data);
      await p.click("#pause");
      await p.selectOption("#activity", "Off");
      await p.click("#resume");
      assert.equal(await p.evaluate(() => rideTest.stats().activity.cars), 0);
    } else assert.equal(summary.entities[2], 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
writeFileSync("data/activity" + stage + ".json", JSON.stringify(results));
