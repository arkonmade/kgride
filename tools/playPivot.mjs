import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { film } from "./film.mjs";
import { chromium } from "playwright-core";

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
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(12000);
  const shot = (name) =>
    page.screenshot({ path: "data/pivot-" + name + ".png" });
  await page.getByText(/Change ride/).click();
  await shot("choose");
  await page.click("#pick-cycle");
  await page.click("#land");
  await page.waitForSelector("body[data-mode=riding]");
  await film(page, "pivot", async () => {
    for (const id of ["cycle", "moto"]) {
      if (id === "moto") {
        await page.click("#pause");
        await page.getByText(/Switch ride/).click();
        await page.click("#pick-moto");
        await page.click("#resume");
        // Start both acceleration checks on the same stretch, clear of the previous turn.
        await page.keyboard.press("r");
        await page.keyboard.press("c");
      }
      await page.waitForTimeout(500);
      await page.keyboard.down("w");
      await page.waitForTimeout(1750);
      await shot(id + "-eye");
      const speed = () => page.locator("#speed").innerText().then(Number);
      const a = await speed();
      await page.keyboard.press("c");
      await page.waitForTimeout(600);
      console.log(id, a, await speed());
      assert(a > 0 && (await speed()) >= a);
      await shot(id + "-chase");
      await page.keyboard.down("a");
      await page.waitForTimeout(150);
      await page.keyboard.up("a");
      await page.waitForTimeout(1100);
      await page.keyboard.up("w");
      await page.keyboard.down("s");
      await page.waitForTimeout(2300);
      await page.keyboard.up("s");
      assert.equal(await speed(), 0);
    }
  });
  await page.keyboard.press("r");
  await page.waitForTimeout(450);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#perspective");
  await page.waitForTimeout(300);
  await shot("phone");
  await page.click("#perspective");
  await page.waitForTimeout(350);
  await shot("portrait");
  assert.deepEqual(errors, []);
  console.log("verified");
} finally {
  await browser.close();
}
