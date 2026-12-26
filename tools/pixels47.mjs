import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "msedge" });
try {
  const page = await browser.newPage();
  await page.goto("http://127.0.0.1:5173/tools/compare47.html");
  const results = await page.evaluate(async () => {
    const images = [...document.images];
    const baked = new Image();
    baked.src = "../data/eastBaked-view.png";
    images.push(images[6], baked);
    const rows = [];
    const pixels = async (image) => {
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    for (let i = 0; i < images.length; i += 2) {
      const a = await pixels(images[i]),
        b = await pixels(images[i + 1]);
      if (a.length !== b.length) throw Error("size mismatch");
      let changed = 0,
        error = 0;
      for (let k = 0; k < a.length; k += 4) {
        const d =
          Math.abs(a[k] - b[k]) +
          Math.abs(a[k + 1] - b[k + 1]) +
          Math.abs(a[k + 2] - b[k + 2]);
        if (d) changed++;
        error += d;
      }
      rows.push({
        name: images[i + 1].src.split("/").at(-1),
        changed,
        mae: error / (a.length * 0.75),
      });
    }
    return rows;
  });
  console.table(results);
  assert.equal(results.length, 5);
} finally {
  await browser.close();
}
