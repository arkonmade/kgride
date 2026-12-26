import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4196, strictPort: true },
});
try {
  const browser = await chromium.launch({
    channel: "msedge",
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 980, height: 640 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    let tries = 0;
    await p.route("**/activity.bin", (r) =>
      ++tries === 1 ? r.fulfill({ status: 503 }) : r.continue(),
    );
    await p.goto(server.resolvedUrls.local[0]);
    await p.waitForSelector("#land:enabled");
    await p.screenshot({ path: "data/beta-welcome.png" });
    await p.click("#land");
    await p.waitForSelector("#cityNotice:not(:empty)");
    await p.waitForSelector('#activity[data-ready="true"]', {
      state: "attached",
    });
    assert.equal(tries, 2);
    await p.keyboard.down("w");
    await p.waitForTimeout(3000);
    await p.keyboard.up("w");
    assert(Number(await p.innerText("#speed")) > 0);
    await p.screenshot({ path: "data/beta-ride.png" });
    await p.keyboard.press("Escape");
    await p.waitForSelector("#menu:visible");
    assert.deepEqual(errors, []);
    console.log("Beta landing, activity retry, riding and pause passed");
  } finally {
    await browser.close();
  }
} finally {
  server.httpServer.close();
}
