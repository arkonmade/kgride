import { chromium } from "playwright-core";
import assert from "node:assert/strict";

import { statSync } from "node:fs";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto("http://127.0.0.1:5173/tools/corridor.html");
  for (const button of await p.locator("button").all()) {
    await button.click();
    const dims = await p.evaluate(async () =>
      Promise.all(
        [...document.images].map(async (i) => {
          await i.decode();
          return [i.naturalWidth, i.naturalHeight];
        }),
      ),
    );
    assert.deepEqual(dims[0], dims[1]);
    await p.locator("input").last().press("ArrowRight");
    assert.equal(await p.locator("input").first().inputValue(), "51");
    console.log(await button.innerText(), dims[0]);
  }
  const file = "data/kg2.webm";
  assert(statSync(file).size > 100000);

  await p.waitForSelector("video");
  await p.evaluate(async () => {
    const v = document.querySelector("video");
    v.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;z-index:10";
    v.controls = false;
    v.muted = true;
    v.playbackRate = 2;
    await v.play();
  });
  for (const t of [5, 28, 51]) {
    await p.waitForFunction(
      (t) => document.querySelector("video").currentTime >= t,
      t,
      { timeout: 40000 },
    );
    const stats = await p.evaluate(() => {
      const v = document.querySelector("video"),
        c = document.createElement("canvas");
      c.width = 64;
      c.height = 36;
      const ctx = c.getContext("2d");
      ctx.drawImage(v, 0, 0, 64, 36);
      const values = ctx
        .getImageData(0, 0, 64, 36)
        .data.filter((_, i) => i % 4 === 1);
      return [
        v.videoWidth,
        v.videoHeight,
        Math.max(...values) - Math.min(...values),
      ];
    });
    assert.deepEqual(stats.slice(0, 2), [1280, 720]);
    assert(stats[2] > 45);
    console.log(t, stats);
    await p.screenshot({ path: "data/decoded" + t + ".png" });
  }
  await p.waitForFunction(() => document.querySelector("video").ended);
  const result = await p.evaluate(() => {
    const v = document.querySelector("video");
    return [
      v.currentTime,
      v.getVideoPlaybackQuality().totalVideoFrames,
      v.error,
    ];
  });
  console.log("Playback seconds, frames, error", result);
  assert(result[0] > 53 && result[1] > 400 && !result[2]);
} finally {
  await browser.close();
}
