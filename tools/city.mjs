import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
mkdirSync("data", { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 720 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  const url = "http://127.0.0.1:5173/";
  const shot = (n) => p.screenshot({ path: "data/city-" + n + ".png" });
  let attempts = 0;
  await p.route("**/city/4_-1.json", (r) => {
    attempts++;
    if (attempts === 1) return r.fulfill({ status: 503 });
    if (attempts === 2) return r.fulfill({ json: { relief: [] } });
    return r.continue();
  });
  await p.goto(url);
  const ready = async () => {
    try {
      await p.waitForSelector("#land:enabled", { timeout: 45000 });
    } catch (e) {
      console.log(await p.innerText("#progress"));
      await shot("failure");
      throw e;
    }
  };
  await ready();
  async function search(name) {
    await p.fill("#query", name);
    await p.press("#query", "Enter");
  }
  await search("Kigali Convention Centre");
  await p.getByText(/Retrying/).waitFor();
  assert(await p.isDisabled("#land"));
  await ready();
  assert.equal(attempts, 3);
  await p.click("#right");
  await p.waitForTimeout(400);
  await shot("dome");
  await p.click("#land");
  await p.waitForSelector("body[data-mode=riding]");
  await p.waitForTimeout(500);
  await shot("ride");
  await p.click("#pause");
  await p.click("#overview");
  for (const name of [
    "Turkish Embassy",
    "Kigali Heights",
    "Rubangura Luxury",
    "Kigali Convention Centre",
    "Turkish Embassy",
    "Kigali Heights",
  ])
    await search(name);
  await ready();
  await p.waitForTimeout(500);
  console.log("Rapid target", await p.innerText("#progress"));
  await shot("heights");
  await p.click("#land");
  await p.waitForSelector("body[data-mode=riding]");
  await p.click("#pause");
  await p.click("#share");
  let [x, z] = new URL(await p.inputValue("#link")).searchParams
    .get("at")
    .split(",")
    .map(Number);
  assert(Math.hypot(x - 968, z + 228) < 125);
  console.log("Destination", x, z);
  await p.goto(url + "?bench");
  const rows = [];
  for (const [x, z] of [
    [-129.55, 22.365],
    [980, -220],
    [1100, -108],
    [1750, -1200],
    [-1100, 1200],
    [980, -220],
    [1100, -108],
    [-129.55, 22.365],
  ]) {
    await p.waitForFunction(() => window.rideTest?.stats().ready);
    await p.evaluate(([x, z]) => window.rideTest.visit(x, z), [x, z]);
    await p.waitForFunction(() => window.rideTest.stats().ready);
    await p.waitForTimeout(400);
    const s = await p.evaluate(() => window.rideTest.stats());
    assert(s.count <= 25 && s.errors === 0);
    rows.push([
      s.center,
      s.calls,
      s.triangles,
      s.geometries,
      s.textures,
      Math.round(s.tileP95),
    ]);
  }
  console.log(rows);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
