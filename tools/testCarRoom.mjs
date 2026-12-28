import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { film } from "./film.mjs";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  async function enter(name, code) {
    const p = await browser.newPage({ viewport: { width: 1024, height: 640 } });
    p.setDefaultTimeout(60000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto("http://127.0.0.1:5173/?meet=" + (code ? "join" : "private"));
    await p.fill("#alias", name);
    if (code) await p.fill("#code", code);
    await p.selectOption("#rideChoice", "car");
    await p.click("#connect");
    await p.waitForSelector("body[data-vehicle=car] #online:visible");
    if (await p.locator("#closeShare").isVisible())
      await p.click("#closeShare");
    return p;
  }
  const a = await enter("Driver");
  const code = await a.locator("#shareRoom strong").textContent();
  assert.equal(code.length, 18);
  const b = await enter("Peer", code);
  for (const p of [a, b])
    await p.waitForSelector(".guest", { state: "attached" });
  await a.bringToFront();
  await a.click("#perspective");
  await a.waitForTimeout(1200);
  await a.screenshot({ path: "data/car-peers.png" });
  await film(a, "hatchback", async () => {
    await a.keyboard.down("w");
    await a.waitForFunction(
      () => +document.querySelector("#speed").textContent >= 12,
    );
    await a.keyboard.up("w");
    await a.waitForTimeout(1800);
    await a.keyboard.down("s");
    await a.waitForFunction(
      () => document.querySelector("#speed").textContent === "0",
    );
    await a.waitForTimeout(400);
    await a.keyboard.down("w");
    await a.waitForFunction(
      () => document.querySelector("#speed").textContent === "R 7",
    );
    await a.waitForTimeout(1200);
    await a.keyboard.up("w");
    await a.keyboard.up("s");
  });
  assert.deepEqual(errors, []);
  console.log("Two private room cars, forward motion and reverse passed");
} finally {
  await browser.close();
}
