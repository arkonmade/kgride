import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
const stage = process.argv[2] || "north";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
mkdirSync("data", { recursive: true });
try {
  const p = await browser.newPage({ viewport: { width: 1080, height: 720 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cases = {
    north: ["Kigali Golf Club", 1222.84, -2074.99],
    east: ["Amahoro National Stadium", 3389, 3],
    west: ["Kigali City Tower", -3300, -600],
  };
  const [name, x, z] = cases[stage];
  let attempts = 0;
  await p.route(
    "**/city/" + Math.floor(x / 250) + "_" + Math.floor(z / 250) + ".json",
    (r) => (++attempts === 1 ? r.fulfill({ status: 503 }) : r.continue()),
  );
  await p.goto("http://127.0.0.1:5173/");
  const ready = async () => {
    try {
      await p.waitForSelector("#land:enabled", { timeout: 45000 });
    } catch (e) {
      console.error(await p.innerText("#progress"));
      await p.screenshot({ path: "data/stalled.png" });
      throw e;
    }
  };
  await ready();
  const search = async (q) => {
    await p.fill("#query", q);
    await p.press("#query", "Enter");
  };
  for (const q of ["Kigali Heights", "Turkish Embassy", name]) await search(q);
  await p.getByText(/Retrying/).waitFor();
  assert(await p.isDisabled("#land"));
  await ready();
  assert(attempts >= 2);
  await p.click("#out");
  await p.waitForTimeout(700);
  await p.screenshot({ path: "data/" + stage + "-aerial.png" });
  await p.click("#land");
  await p.waitForSelector("body[data-mode=riding]");
  await p.waitForTimeout(600);
  await p.screenshot({ path: "data/" + stage + "-street.png" });
  await p.click("#pause");
  await p.click("#share");
  const coords = new URL(await p.inputValue("#link")).searchParams
    .get("at")
    .split(",")
    .map(Number);
  console.log(stage, coords);
  assert(Math.hypot(x - coords[0], z - coords[1]) <= 125.1);
  if (stage === "east") {
    await p.click("#overview");
    await search("BK Arena");
    await ready();
    await p.waitForTimeout(500);
    await shotArena();
    async function shotArena() {
      await p.screenshot({ path: "data/arena-aerial.png" });
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
