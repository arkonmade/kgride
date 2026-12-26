import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const prefix = process.argv[2] || "after69";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 768 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 500));
  });
  const url = "http://127.0.0.1:5173/?bench&arena=street";
  await p.goto(url);
  const ready = () => p.waitForFunction(() => window.rideTest?.stats().ready);
  await ready();
  const cold = await p.evaluate(() => performance.now());
  const rows = [];
  for (const [key, x, z, yaw] of [
    ["street", 3426.98, -309.28, -2.59],
    ["avenue", 3456.99, -334.62, 2.33],
    ["gate", 3440, -256, -2.15],
    ["stadium", 3290, -154, -2.55],
    ["shops", 3386, -271, 0.67],
    ["approach", 3330, -208, -1.52],
  ]) {
    await p.evaluate((a) => window.rideTest.visit(...a), [x, z, yaw]);
    await ready();
    await p.waitForTimeout(2300);
    const row = await p.evaluate(
      async (ms) => {
        const times = [],
          cpu = [];
        let last;
        const start = performance.now();
        await new Promise((resolve) =>
          requestAnimationFrame(function frame(t) {
            if (last) times.push(t - last);
            last = t;
            cpu.push(window.rideTest.stats().activity.cpu);
            if (t - start < ms) requestAnimationFrame(frame);
            else resolve();
          }),
        );
        const q = (a) => {
          a.sort((u, v) => u - v);
          return [0.5, 0.95, 0.99, 1].map(
            (f) => +a[Math.ceil(f * a.length) - 1].toFixed(2),
          );
        };
        return { ...window.rideTest.stats(), frames: q(times), cpu: q(cpu) };
      },
      key === "street" ? 8000 : 1600,
    );
    rows.push({ key, ...row });
    console.log(key, row.frames, row.calls, row.triangles, row.activity.people);
    await p.screenshot({ path: "data/" + prefix + "-" + key + "-hud.png" });

    const style = await p.addStyleTag({
      content: "body > :not(canvas:first-child){visibility:hidden!important}",
    });
    await p.screenshot({ path: "data/" + prefix + "-" + key + ".png" });
    await style.evaluate((s) => s.remove());
  }
  await p.click("#pause");
  await p.click("#overview");
  await p.fill("#query", "BK Arena");
  await p.press("#query", "Enter");
  await p.waitForSelector("#land:enabled");
  await p.click("#compact");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "data/" + prefix + "-aerial.png" });
  writeFileSync(
    "data/" + prefix + ".json",
    JSON.stringify({ cold, rows, errors }),
  );
  console.log(cold, errors.slice(0, 2));
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
