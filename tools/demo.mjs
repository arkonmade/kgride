import { mkdirSync } from "node:fs";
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
  await film(page, "arrival", async () => {
    for (const id of ["right", "right", "in", "left"]) {
      await page.click("#" + id);
      await page.waitForTimeout(550);
    }
    await page.click("#land");
    await page.waitForSelector("body[data-mode=riding]");
    await page.waitForTimeout(1000);
  });
  await film(page, "freelook", async () => {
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
