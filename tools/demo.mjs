import { chromium } from "playwright-core";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("data", { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  await page.goto("http://127.0.0.1:5173/");
  await page.waitForSelector("#land:enabled");
  async function film(name, actions) {
    await page.evaluate(() => {
      const stream = document
        .querySelector("canvas:not(#map)")
        .captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp8",
        videoBitsPerSecond: 5000000,
      });
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      window.finish = () =>
        new Promise((resolve) => {
          recorder.onstop = () => {
            stream.getTracks().forEach((track) => track.stop());
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.readAsDataURL(new Blob(chunks));
          };
          recorder.stop();
        });
      recorder.start(500);
    });
    await actions();
    const bytes = Buffer.from(
      await page.evaluate(() => window.finish()),
      "base64",
    );
    writeFileSync("data/" + (process.argv[2] || "") + name + ".webm", bytes);
    const playback = await page.evaluate(
      async (name) => {
        const v = document.createElement("video");
        v.muted = true;
        v.src = "/data/" + name + ".webm";
        await v.play();
        await new Promise((ok, bad) => {
          v.onended = ok;
          v.onerror = bad;
          setTimeout(() => bad(Error("Playback timeout")), 30000);
        });
        return [v.currentTime, v.getVideoPlaybackQuality().totalVideoFrames];
      },
      (process.argv[2] || "") + name,
    );
    console.log(name, bytes.length, playback);
    assert(playback[0] > 3 && playback[1] > 20);
  }
  await film("arrival", async () => {
    for (const id of ["right", "right", "in", "left"]) {
      await page.click("#" + id);
      await page.waitForTimeout(550);
    }
    await page.click("#land");
    await page.waitForSelector("body[data-mode=riding]");
    await page.waitForTimeout(1000);
  });
  await film("freelook", async () => {
    await page.keyboard.down("w");
    await page.waitForTimeout(1800);
    await page.mouse.move(540, 310);
    await page.mouse.down();
    await page.mouse.move(760, 375, { steps: 24 });
    await page.waitForTimeout(1200);
    await page.mouse.up();
    await page.keyboard.up("w");
    await page.waitForTimeout(2400);
  });
} finally {
  await browser.close();
}
