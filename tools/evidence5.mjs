import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:5173/?activity=off");
  for (let n = 51; n <= 55; n++) {
    const result = await page.evaluate(async (n) => {
      const video = document.createElement("video");
      video.src = "/data/phase" + n + ".webm";
      video.muted = true;
      video.playbackRate = 2;
      const ended = new Promise((ok, bad) => {
        video.onended = ok;
        video.onerror = bad;
        setTimeout(() => bad(Error("Playback timed out")), 20000);
      });
      await video.play();
      await ended;
      return {
        duration: video.currentTime,
        frames: video.getVideoPlaybackQuality().totalVideoFrames,
      };
    }, n);
    assert(result.duration > 5 && result.frames > 0);
    console.log(n, result);
  }
} finally {
  await browser.close();
}
