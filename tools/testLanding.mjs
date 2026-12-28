import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1080, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(60000);
  await page.goto("http://127.0.0.1:5173/?at=976.46475,573.16775");
  await page.waitForSelector("#land:enabled");
  const message = await page.locator("#progress").textContent();
  console.log(message);
  assert.match(message, /KG 609 Street.*clear start nearby/);
  await page.screenshot({ path: "data/rcA2-clear.png" });
  await page.click("#land");
  await page.waitForSelector("body[data-mode=riding]");
  await page.keyboard.down("w");
  await page.waitForFunction(
    () => Number(document.querySelector("#speed").textContent) > 5,
  );
  await page.keyboard.up("w");
  await page.screenshot({ path: "data/rcA2-moving.png" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
