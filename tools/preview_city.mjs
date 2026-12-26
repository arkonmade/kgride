import { preview } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
for (const dir of ["city", "world"])
  for (const f of readdirSync("public/" + dir)) {
    assert(
      readFileSync("dist/" + dir + "/" + f).equals(
        readFileSync("public/" + dir + "/" + f),
      ),
      f,
    );
  }
const server = await preview({
  preview: { host: "127.0.0.1", port: 4175, strictPort: true, open: false },
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 640 } });
  const errors = [];
  const paths = new Set();
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    const path = new URL(r.url()).pathname;
    if (r.status() >= 400) errors.push(path);
    if (/^\/(world|city)\/.+\.(json|bin)$/.test(path)) paths.add(path);
  });
  await p.goto("http://127.0.0.1:4175/");
  await p.waitForSelector("#land:enabled");
  console.log(
    "Cold geography",
    paths.size,
    [...paths].reduce((n, path) => n + readFileSync("dist" + path).length, 0),
  );
  await p.fill("#query", "Kigali Convention Centre");
  await p.press("#query", "Enter");
  await p.waitForSelector("#land:enabled");
  await p.click("#land");
  await p.waitForSelector("body[data-mode=riding]");
  await p.keyboard.down("w");
  await p.waitForFunction(
    () => parseFloat(document.querySelector("#stats").innerText) > 2,
  );
  await p.keyboard.up("w");
  await p.click("#pause");
  await p.click("#share");
  const x = Number(
    new URL(await p.inputValue("#link")).searchParams.get("at").split(",")[0],
  );
  assert(x > 950);
  assert(!(await p.evaluate(() => window.rideTest)));
  assert.deepEqual(errors, []);
  console.log("Production launch passed", x);
} finally {
  await browser.close();
  server.httpServer.close();
}
