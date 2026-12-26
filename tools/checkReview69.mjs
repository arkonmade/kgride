import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { preview } from "vite";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
let server;
try {
  const p = await b.newPage(),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:5173/tools/review69.html");
  for (const button of await p.locator("nav button").all()) {
    await button.click();
    for (let i = 0; i < 2; i++) {
      if (await p.isEnabled("#hud")) await p.click("#hud");
      await p.evaluate(() =>
        Promise.all(
          [...document.querySelectorAll("figure img,section img")].map((i) =>
            i.decode(),
          ),
        ),
      );
    }
  }
  await p.click("nav button:first-child");
  await p.press("#slider", "ArrowRight");
  assert(
    (await p.locator("#after").evaluate((e) => e.style.clipPath)).includes(
      "51%",
    ),
  );
  await p.click("summary");
  await p.setInputFiles(
    "#file",
    "public/kg-review-images/bkarena-amahoro-real.webp",
  );
  await p.evaluate(() => document.querySelector("#ref").decode());
  await p.evaluate(() => document.querySelector("video").play());
  await p.waitForFunction(
    () => document.querySelector("video").currentTime > 1,
  );
  const t = await p.evaluate(() => document.querySelector("video").duration);
  console.log("video duration", t);
  if (isFinite(t)) assert(t >= 60 && t <= 120);
  server = await preview({
    preview: { host: "127.0.0.1", port: 4198, strictPort: true },
  });
  const asset = p.waitForResponse((r) => r.url().endsWith(".glb") && r.ok(), {
    timeout: 60000,
  });
  await p.goto("http://127.0.0.1:4198/?at=3426.98,-309.28");
  await p.click("#land:enabled");
  console.log("production", (await asset).url());
  await p.waitForSelector("body[data-mode=riding]");
  await p.keyboard.down("w");
  await p.waitForTimeout(2400);
  await p.keyboard.up("w");
  console.log(await p.innerText("body").then((s) => s.slice(0, 150)));
  await p.screenshot({ path: "data/production69.png" });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
  server?.httpServer.close();
}
