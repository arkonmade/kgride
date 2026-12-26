import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
const out = "data/capture692/",
  url = "http://127.0.0.1:5173/experiments/capture692/";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const log = [];
  for (const phone of [false, true]) {
    const p = await browser.newPage({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1152, height: 720 },
      hasTouch: phone,
      isMobile: phone,
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.waitForSelector('body[data-lod="detail.glb"]');
    const ready = await p.evaluate(() => performance.now());
    const shot = (name) => p.screenshot({ path: out + name + ".png" });
    await shot(phone ? "phone" : "front");
    const result = await p.evaluate(async () => {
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
        frame: [0.5, 0.95, 0.99].map(
          (q) => +times[Math.ceil(q * times.length) - 1].toFixed(2),
        ),
        bytes: performance
          .getEntriesByType("resource")
          .reduce((a, b) => a + b.transferSize, 0),
      };
    });
    assert(result.triangles > 200000 && result.calls === 1);
    console.log(phone, ready, result);
    log.push({ phone, ready, ...result });
    if (!phone) {
      await p.evaluate(() => {
        const c = document.querySelector("canvas"),
          rec = new MediaRecorder(c.captureStream(24), {
            mimeType: "video/webm;codecs=vp8",
            videoBitsPerSecond: 4000000,
          }),
          chunks = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        window.finish = () =>
          new Promise((resolve) => {
            rec.onstop = async () => {
              const reader = new FileReader();
              reader.onload = () => {
                window.movie = reader.result.split(",")[1];
                resolve(window.movie.length);
              };
              reader.readAsDataURL(new Blob(chunks));
            };
            rec.stop();
          });
        rec.start();
      });
      for (const [key, ms, name] of [
        ["w", 1600, "near"],
        ["a", 1050, "side"],
        ["e", 1200, "high"],
        ["s", 3400, "wide"],
        ["d", 2050, "opposite"],
        ["q", 1900, "low"],
        ["a", 1100, "back"],
        ["w", 1600, "return"],
      ]) {
        await p.keyboard.down(key);
        await p.waitForTimeout(ms);
        await p.keyboard.up(key);
        await shot(name);
      }
      const n = await p.evaluate(() => window.finish());
      const data = [];
      for (let i = 0; i < n; i += 500000)
        data.push(
          await p.evaluate((i) => window.movie.slice(i, i + 500000), i),
        );
      writeFileSync(out + "walk.webm", Buffer.from(data.join(""), "base64"));
      await p.click("#mode");
      await shot("wire");
      await p.click("#reset");
    } else {
      await p.tap("#mode");
      assert.equal(await p.innerText("#mode"), "Texture");
    }
    assert.deepEqual(errors, []);
    await p.close();
  }
  writeFileSync(out + "metrics.json", JSON.stringify(log));
} finally {
  await browser.close();
}
