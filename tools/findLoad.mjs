import { instrument, summary } from "./profile31.mjs";
const profile = process.argv.includes("--profile");
import { chromium } from "playwright-core";
import WS from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4182/";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const sockets = [];
async function client(mobile) {
  const p = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 980, height: 600 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  p.setDefaultTimeout(60000);
  await p.addInitScript(() => {
    const Old = WebSocket;
    window.WebSocket = class extends Old {
      constructor(...args) {
        super(...args);
        this.onData = (e) => {
          const m = JSON.parse(e.data);
          if (m.match) {
            if (window.last?.phase !== m.match.phase)
              window.changed = Date.now();
            window.last = m.match;
            window.rx += e.data.length;
            window.updates++;
          }
        };
        window.rx = window.updates = 0;
        this.addEventListener("message", this.onData);
      }
    };
  });
  return p;
}
async function sample(p) {
  console.log(
    await p.evaluate(async () => {
      const samples = [],
        bytes = window.rx,
        count = window.updates,
        t = performance.now();
      let last = t;
      for (let i = 0; i < 120; i++) {
        await new Promise(requestAnimationFrame);
        const n = performance.now();
        samples.push(n - last);
        last = n;
      }
      samples.sort((a, b) => a - b);
      return {
        ms: [samples[59], samples[113], samples[118]],
        bytes: ((window.rx - bytes) * 1000) / (last - t),
        hz: ((window.updates - count) * 1000) / (last - t),
        heap: performance.memory.usedJSHeapSize,
      };
    }),
  );
}
try {
  const a = await client(false),
    b = await client(true);
  console.log(browser.version());
  if (profile) await instrument(a);
  await a.goto((profile ? "http://127.0.0.1:5173/" : base) + "?meet=private");
  await a.selectOption("#modeChoice", "find");
  await a.fill("#alias", "Lou");
  await a.click("#connect");
  await a.waitForSelector("#round:visible");
  const key = await a.innerText("#shareRoom strong");
  await b.goto(base + "?meet=join#" + key);
  await b.fill("#alias", "Sam");
  await b.tap("#connect");
  await b.waitForSelector("#round:visible");
  console.log(
    await a.evaluate(() => {
      const gl = document
        .querySelector("canvas:not(#map)")
        .getContext("webgl2");
      return gl?.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL,
      );
    }),
  );
  const n = Number(process.argv[2] || 8);
  for (let i = 2; i < n; i++) {
    const s = new WS("ws://127.0.0.1:4182/meet", { origin: base.slice(0, -1) });
    sockets.push(s);
    await once(s, "open");
    s.send(JSON.stringify([key, "Test" + i, "cycle"]));
    await once(s, "message");
    s.send('["ready"]');
    let seq = 0;
    const timer = setInterval(() => {
      if (s.readyState === 1) s.send(JSON.stringify(["drive", ++seq, 0, 0, 0]));
    }, 100);
    s.on("close", () => clearInterval(timer));
  }
  await a.click("#ready");
  await b.tap("#ready");
  await a.click("#begin");
  await b.waitForFunction(() => window.last.phase === "Hiding");
  console.log(
    "phase gap",
    (await b.evaluate(() => window.changed)) -
      (await a.evaluate(() => window.changed)),
  );
  await b.screenshot({ path: "data/find-touch-" + n + ".png" });
  assert.equal(await b.evaluate(() => window.last.members.length), n);
  assert(
    await b.evaluate(
      () =>
        document.querySelector("#hunt").getBoundingClientRect().bottom <
        document.querySelector("#hud").getBoundingClientRect().top,
    ),
  );
  if (profile) await a.evaluate(() => (window.meters = {}));
  await a.keyboard.down("w");
  await a.waitForTimeout(900);
  await a.keyboard.up("w");
  await a.keyboard.down("s");
  await a.waitForTimeout(1500);
  await a.keyboard.up("s");
  assert.equal(await b.evaluate(() => window.last.visible.length), 1);
  await b.waitForFunction(() => window.last.phase === "Searching");
  await b.screenshot({ path: "data/find-touch-search-" + n + ".png" });
  assert.equal(await b.evaluate(() => window.last.visible.length), n);
  const trace = await a.context().newCDPSession(a);
  await trace.send("Performance.enable");
  const metrics = async () =>
    Object.fromEntries(
      (await trace.send("Performance.getMetrics")).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  if (profile) {
    await trace.send("Profiler.enable");
    await trace.send("Profiler.start");
  }
  const before = await metrics();
  await sample(a);
  await sample(a);
  const after = await metrics();
  console.log(
    "desktop timing deltas (seconds)",
    Object.fromEntries(
      [
        "Timestamp",
        "TaskDuration",
        "ScriptDuration",
        "LayoutDuration",
        "RecalcStyleDuration",
      ].map((k) => [k, after[k] - before[k]]),
    ),
  );
  if (profile) {
    const { profile: cpu } = await trace.send("Profiler.stop");
    const gc = cpu.nodes
      .filter((node) => node.callFrame.functionName === "(garbage collector)")
      .reduce((sum, node) => sum + node.hitCount, 0);
    console.log("GC samples / total", gc, cpu.samples.length);
  }
  await trace.detach();
  const pedal = await b.locator('[data-key="ArrowUp"]').boundingBox();
  const session = await b.context().newCDPSession(b);
  const t = Date.now(),
    start = await a.evaluate(() => last.visible.find((q) => q[1] === "Sam")[4]);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: pedal.x + 5, y: pedal.y + 5 }],
  });
  await a.waitForFunction(
    (z) => last.visible.find((q) => q[1] === "Sam")[4] !== z,
    start,
  );
  console.log("touch to remote observed", Date.now() - t);
  await b.waitForTimeout(950);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await b.tap('[data-key="ArrowDown"]');
  if (profile) await summary(a);
  console.log("mixed checks passed");
} finally {
  for (const s of sockets) s.close();
  await browser.close();
}
