import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const root = "http://127.0.0.1:4183/";
const errors = [];
try {
  // The starting road itself is over 3 km outside the former room radius.
  const a = await browser.newPage({ viewport: { width: 1200, height: 780 } });
  const b = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  for (const [i, p] of [a, b].entries()) {
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(45000);
    await p.goto(root);
    await p.waitForSelector("#land:enabled");
    assert.equal(await p.textContent("#progress"), "BK Arena");
    await p.screenshot({ path: "data/welcome" + i + ".png" });
    await p.click(i ? "#entry a[href*=join]" : "#entry a[href*=private]");
    await p.waitForSelector("#meet[open]");
    assert.equal(await p.inputValue("#rideChoice"), "cycle");
    await p.fill("#alias", i ? "Guest" : "Owner");
    if (i) await p.fill("#code", await a.textContent("#shareRoom strong"));
    await p.screenshot({ path: "data/room" + i + ".png" });
    await p.click("#connect");
    await p.waitForSelector("#online:visible");
    await p.waitForFunction(() =>
      document.querySelector("#online b").textContent.includes("online"),
    );
    assert.equal(await p.getAttribute("#perspective", "aria-pressed"), "true");
    console.log(await p.textContent("#online b"));
  }
  await a.waitForFunction(() =>
    document.querySelector("#online b").textContent.includes("2 online"),
  );
  for (const p of [a, b]) {
    await p.bringToFront();
    await p.keyboard.down("w");
    await p.waitForFunction(
      () => Number(document.querySelector("#speed").textContent) > 4,
    );
    await p.waitForFunction(
      () => parseFloat(document.querySelector("#stats").textContent) >= 8,
    );
    await p.keyboard.up("w");
    console.log(
      await p.textContent("#speed"),
      await p.textContent("#online b"),
    );
    await p.screenshot({ path: "data/roam" + (p === a ? 0 : 1) + ".png" });
    assert.match(await p.textContent("#online b"), /2 online/);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
