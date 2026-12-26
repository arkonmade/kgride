import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const p = await browser.newPage();
  const name = process.argv[2];
  assert(["north", "east", "west"].includes(name));
  await p.goto("http://127.0.0.1:5173/data/" + name + ".webm");
  const result = await p.evaluate(async () => {
    const v = document.querySelector("video");
    v.muted = true;
    v.playbackRate = 2;
    await v.play();
    await new Promise((ok, bad) => {
      v.onended = ok;
      v.onerror = bad;
      setTimeout(() => bad(Error("Playback timeout")), 150000);
    });
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 36;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(v, 0, 0, 64, 36);
    const green = ctx
      .getImageData(0, 0, 64, 36)
      .data.filter((_, i) => i % 4 === 1);
    return [
      v.currentTime,
      v.getVideoPlaybackQuality().totalVideoFrames,
      v.videoWidth,
      v.videoHeight,
      Math.max(...green) - Math.min(...green),
    ];
  });
  console.log(name, result);
  assert(
    result[0] > 20 &&
      result[1] > 200 &&
      result[2] === 1280 &&
      result[3] === 720 &&
      result[4] > 40,
  );
} finally {
  await browser.close();
}
