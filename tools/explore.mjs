import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("data", { recursive: true });
const stage = Number(process.argv[2] || 35);
const browser = await chromium.launch({
  channel: process.argv[3] === "chrome" ? "chrome" : "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 640 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  let tries = 0;
  await p.route("**/world/-1_0.json", (r) =>
    ++tries === 1 ? r.fulfill({ status: 503 }) : r.continue(),
  );
  await p.goto("http://127.0.0.1:5173/");
  await p.getByText(/Retrying/).waitFor();
  assert(await p.isDisabled("#land"));
  await p.waitForSelector("#land:enabled");
  await p.click("#in");
  await p.click("#right");
  await p.mouse.click(490, 320);
  await p.waitForSelector("#land:enabled");
  const shot = (name) =>
    p.screenshot({ path: "data/phase" + stage + "-" + name + ".png" });
  if (stage >= 33) {
    await p.fill("#query", "Turkish Embassy");
    await p.press("#query", "Enter");
    await p.waitForSelector("#land:enabled");
    assert.match(await p.innerText("#progress"), /KG 2 Avenue/);
  }
  await shot("overview");
  await p.click("#land");
  await p.waitForSelector("body[data-mode=descent]");
  await shot("flight");
  await p.waitForSelector("body[data-mode=riding]");
  await p.click("#pause");
  if (stage >= 34) {
    await p.click("#audio");
    await p.waitForSelector("#audio[aria-pressed=true]");
  }
  await p.click("#resume");
  await shot("ride");
  await p.click("#pause");
  if (stage >= 35) {
    if (stage >= 65 && stage < 100) {
      assert(await p.locator("#ideas button").count());
      await p.selectOption("#quality", "adaptive");
      await p.keyboard.press("Escape");
      await p.waitForSelector("body[data-mode=riding]");
      await p.waitForTimeout(2600);
      await p.keyboard.press("Escape");
      await p.waitForSelector("#menu:visible");
    }
    await p.selectOption("#quality", "low");
    await p.click("#share");
    const link = await p.inputValue("#link");
    assert(link.includes("?at="));
    await shot("pause");
    await p.click("#restart");
    await p.click("#pause");
    await p.goto(link);
    await p.waitForSelector("#land:enabled");
    await p.check("#reduce");
    await p.click("#land");
    await p.waitForSelector("body[data-mode=riding]");
    await p.click("#pause");
  }
  await p.click("#overview");
  await p.waitForSelector("#land:enabled");
  if (stage >= 32) {
    await p.goto("http://127.0.0.1:5173/?bench");
    await p.waitForFunction(() => window.rideTest?.stats().ready);
    if (stage >= 34) {
      await p.mouse.move(530, 250);
      await p.mouse.down();
      await p.mouse.move(355, 250);
      await p.waitForFunction(
        () => Math.abs(window.rideTest.stats().look) > 0.5,
      );
      await shot("look");
      await p.mouse.up();
      await p.waitForFunction(
        () => Math.abs(window.rideTest.stats().look) < 0.03,
      );
    }
    const [x, y, z] = await p.evaluate(() => window.rideTest.stats().landmark);
    assert(
      Math.abs(x + 93.14) < 0.01 && Math.abs(z - 25.99) < 0.01 && y > 1400,
    );
  }
  if (stage >= 35) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto("http://127.0.0.1:5173/");
    await p.waitForSelector("#land:enabled");
    await shot("welcome");
    let attempts = 0;
    await p.route("**/world/-3_-3.json", (r) =>
      ++attempts === 1 ? r.fulfill({ status: 503 }) : r.continue(),
    );
    await p.goto("http://127.0.0.1:5173/?at=-602,-534");
    await p.getByText(/Retrying/).waitFor();
    assert(await p.isDisabled("#land"));
    await p.waitForSelector("#land:enabled");
    assert.match(await p.innerText("#progress"), /KG 666 Street/);
    await p.click("#land");
    await p.waitForSelector("body[data-mode=riding]");
    assert.match(await p.innerText("#street"), /KG 666 Street/);
    assert.equal(attempts, 2);
    await shot("remote");
  }
  assert.deepEqual(errors, []);
  console.log(stage, "passed", tries);
} finally {
  await browser.close();
}
