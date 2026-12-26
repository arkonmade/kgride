import { chromium } from "playwright-core";
import { preview } from "vite";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const tag = process.argv[2];
assert(/^rc[12]$/.test(tag));
const server = await preview({
  build: {
    outDir: "data/" + tag + (process.argv.includes("--final") ? "-final" : ""),
  },
  preview: { host: "127.0.0.1", port: 4197, strictPort: true },
});
const origin = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 640 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith(origin))
      errors.push(r.url());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.addInitScript(() => {
    window.times = [];
    function frame(now) {
      if (window.last) window.times.push(now - window.last);
      window.last = now;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
  const rows = [];
  for (const [key, name] of Object.entries({
    kg: "",
    centre: "Kigali Convention Centre",
    heights: "Kigali Heights",
    kacyiru: "Kacyiru Hospital",
    nyarutarama: "Nyarutarama Medical Center",
    golf: "Kigali Golf Club",
    stadium: "Amahoro National Stadium",
    arena: "BK Arena",
  })) {
    if (!name) await p.goto(origin);
    else {
      await p.fill("#query", name);
      await p.press("#query", "Enter");
    }
    await p.waitForTimeout(250);
    await p.waitForSelector("#land:enabled");
    const result = await p.evaluate(() => {
      const a = times.splice(0).sort((x, y) => x - y);
      return [
        performance.now(),
        a.length,
        a[Math.ceil(a.length * 0.99) - 1],
        a.at(-1),
        document.querySelector("#progress").textContent,
      ];
    });
    console.log(key, result);
    rows.push([key, ...result]);
    await p.waitForTimeout(700);
    await p.screenshot({ path: "data/" + tag + "-" + key + ".png" });
    assert(await p.isEnabled("#land"));
    if (tag === "rc2") {
      await p.click("#compact");
      assert(await p.isVisible("#land"));
      await p.screenshot({ path: "data/rc2-open-" + key + ".png" });
      await p.click("#compact");
    }
    if (!name) {
      await p.click("#land");
      await p.waitForSelector('#activity[data-ready="true"]', {
        state: "attached",
      });
      await p.keyboard.down("w");
      await p.waitForTimeout(3000);
      await p.keyboard.up("w");
      assert(Number(await p.innerText("#speed")) > 0);
      await p.keyboard.press("Escape");
      await p.click("#share");
      const link = await p.inputValue("#link");
      assert(link.startsWith(origin + "?at="));
      await p.goto(link);
      await p.waitForSelector("#land:enabled");
    }
    await p.evaluate(() => {
      times.length = 0;
    });
  }
  writeFileSync("data/" + tag + "-measure.json", JSON.stringify(rows));
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
