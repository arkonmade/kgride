// Scan every tile as the highest detail centre. Crossings are tested separately.
import { chromium } from "playwright-core";
import {
  readFileSync,
  writeFileSync,
  appendFileSync,
  mkdirSync,
} from "node:fs";
import assert from "node:assert/strict";
const { regions } = JSON.parse(readFileSync("src/city.json"));
const cells = new Set();
for (const {
  box: [a, b, c, d],
} of regions)
  for (let j = b; j < d; j++)
    for (let i = a; i < c; i++) cells.add(i + "_" + j);
const order = [...cells]
  .map((k) => k.split("_").map(Number))
  .sort(([i, j], [a, b]) => j - b || (j % 2 ? i - a : a - i));
mkdirSync("data", { recursive: true });
const file = "data/sweep" + (process.argv[2] || "4") + ".jsonl";
writeFileSync(file, "");
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const errors = [];
  const p = await browser.newPage({ viewport: { width: 640, height: 400 } });
  p.on("pageerror", (e) => errors.push(e.message));
  let network = 0,
    requests = 0;
  const cdp = await p.context().newCDPSession(p);
  await cdp.send("Network.enable");
  cdp.on("Network.loadingFinished", (e) => {
    network += e.encodedDataLength;
    requests++;
  });
  await p.goto("http://127.0.0.1:5173/?bench");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  const records = [];
  for (const [i, j] of order) {
    const start = Date.now();
    await p.evaluate(
      ([i, j]) => window.rideTest.visit((i + 0.5) * 250, (j + 0.5) * 250),
      [i, j],
    );
    await p.waitForFunction(() => window.rideTest.stats().ready);
    const state = await p.evaluate(async () => {
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      return window.rideTest.stats();
    });
    const { usedSize } = await cdp.send("Runtime.getHeapUsage");
    const sample = {
      ...state,
      heap: usedSize,
      network,
      requestsCompleted: requests,
      elapsed: Date.now() - start,
    };
    assert.equal(state.center, i + "_" + j);
    assert(state.count <= 25 && state.errors === 0);
    records.push(sample);
    appendFileSync(file, JSON.stringify(sample) + "\n");
    if (records.length % 25 === 0)
      console.log(records.length, "centres", sample.center);
  }
  for (const k of [
    "calls",
    "triangles",
    "geometries",
    "textures",
    "heap",
    "tileP95",
    "elapsed",
    "network",
  ]) {
    const values = records.map((s) => s[k]).sort((a, b) => a - b);
    console.log(k, values[Math.floor(values.length * 0.95)], values.at(-1));
  }
  assert.deepEqual(errors, []);
  console.log(records.length, "complete");
} finally {
  await browser.close();
}
