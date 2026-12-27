import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4199, strictPort: true },
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:5173/");
  console.log(
    await p.evaluate(async () =>
      (await import("/tools/assets/registry.test.ts")).verify(),
    ),
  );
  for (const path of [
    "experiments/geo691/review.html",
    "experiments/capture692/",
    "experiments/capture693/",
    "data/capture693/final.png",
    "public/sample-reference-images/x",
  ]) {
    assert.equal(
      (await p.request.get("http://127.0.0.1:5173/" + path)).status(),
      404,
    );
  }
  await p.goto("http://127.0.0.1:4199/");
  await p.waitForSelector("#land:enabled");
  await p.getByText(/Change ride/).click();
  await p.click("#pick-moto");
  await p.click("#land");
  await p.waitForSelector("body[data-mode=riding][data-vehicle=moto]");
  await p.keyboard.press("c");
  await p.keyboard.down("w");
  await p.waitForFunction(
    () => +document.querySelector("#speed").textContent > 20,
  );
  await p.screenshot({ path: "data/pivot-production.png" });
  assert.deepEqual(errors, []);
  console.log("Production motorcycle passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
