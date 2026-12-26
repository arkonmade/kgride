import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const origin = "http://127.0.0.1:5173/";
try {
  const p = await b.newPage({ viewport: { width: 880, height: 550 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const name of ["car", "suv", "bus", "van", "moto", "people"]) {
    await p.goto(origin + "tools/studio69.html?" + name);
    await p.waitForSelector("body[data-ready=yes]");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "data/69-" + name + ".png" });
  }
  const phone = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  phone.on("pageerror", (e) => errors.push(e.message));
  let tries = 0;
  await phone.route(/\/precinct\.glb$/, (r) =>
    ++tries === 1 ? r.fulfill({ status: 503 }) : r.continue(),
  );
  await phone.goto(origin + "?bench&arena=street");
  await phone.waitForFunction(() => window.rideTest?.stats().ready);
  await phone.waitForFunction(
    () =>
      performance
        .getEntriesByType("resource")
        .filter((e) => e.name.endsWith("precinct.glb")).length >= 2,
  );
  await phone.waitForTimeout(2800);
  await phone.screenshot({ path: "data/69-mobile.png" });
  const stat = await phone.evaluate(() => ({
    game: window.rideTest.stats(),
    asset: performance
      .getEntriesByType("resource")
      .filter((e) => e.name.endsWith("precinct.glb"))
      .map((e) => [e.duration, e.transferSize]),
  }));
  console.log(tries, stat);
  assert.equal(tries, 2);
  assert.equal(stat.game.errors, 0);
  assert(stat.game.activity.walks > 0);
  writeFileSync("data/mobile69.json", JSON.stringify(stat));
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
