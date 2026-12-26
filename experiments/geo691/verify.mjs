import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const url = "http://127.0.0.1:5191/";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url + "experiments/geo691/review.html");
  for (const el of await p.locator("#shots button").all()) {
    await el.click();
    await p.locator("#frame").evaluate((e) => e.decode());
  }
  await p.locator("video").evaluate((v) => v.play());
  await p.waitForFunction(
    () => document.querySelector("video").currentTime > 1,
  );
  console.log("video", await p.locator("video").evaluate((v) => v.duration));
  for (const fail of [false, true]) {
    if (fail) await p.route("**/bk691.jpg", (r) => r.fulfill({ status: 503 }));
    await p.goto(url + "?bench&arena=street");
    await p.waitForFunction(() => window.rideTest?.stats().ready);
    await p.waitForSelector(
      "body[data-photo=" + (fail ? "failed" : "ready") + "]",
    );
    assert(
      await p.locator("#pause").evaluate((e) => {
        const r = e.getBoundingClientRect();
        return e.contains(
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
        );
      }),
    );
    await p.tap("#study summary");
    await p.locator("#study input[type=range]").fill("2.4");
    await p.waitForTimeout(1000);
    await p.screenshot({ path: "data/mobile691" + fail + ".png" });
    const s = await p.evaluate(() => window.rideTest.stats());
    assert.equal(s.errors, 0);
    console.log(fail, s.calls, s.triangles, s.textures);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
