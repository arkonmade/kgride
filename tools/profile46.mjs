import { chromium } from "playwright-core";
import { writeFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const label = process.argv[2] || "current";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 980, height: 600 } });
  const events = [],
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const cdp = await p.context().newCDPSession(p);
  cdp.on("Tracing.dataCollected", ({ value }) =>
    events.push(
      ...value.filter((e) => e.name === "MinorGC" || e.name === "MajorGC"),
    ),
  );
  await cdp.send("Network.enable");
  let network = 0;
  cdp.on("Network.loadingFinished", (e) => (network += e.encodedDataLength));
  await cdp.send("Tracing.start", {
    categories: "devtools.timeline,v8",
    transferMode: "ReportEvents",
  });
  await p.addInitScript(() => {
    const m = (window.metrics = {
      frame: [],
      long: [],
      assembly: [],
      worker: [],
      paint: [],
      tile: [],
      buffer: [],
      texture: [],
      shader: [],
    });
    const milestones = (window.milestones = {});
    let last;
    const time = (now) => {
      if (!milestones.controls && window.rideTest)
        milestones.controls = performance.now();
      if (last) m.frame.push(now - last);
      last = now;
      requestAnimationFrame(time);
    };
    requestAnimationFrame(time);
    new PerformanceObserver((list) =>
      m.long.push(...list.getEntries().map((e) => e.duration)),
    ).observe({ type: "longtask" });
    addEventListener("tileTiming", (e) => {
      for (const [k, v] of Object.entries(e.detail)) (m[k] ??= []).push(v);
    });
    const gl = WebGL2RenderingContext.prototype;
    for (const name of [
      "drawElements",
      "drawArrays",
      "drawElementsInstanced",
    ]) {
      const draw = gl[name];
      gl[name] = function (...args) {
        if (!milestones.draw) {
          milestones.draw = performance.now();
          const ext = this.getExtension("WEBGL_debug_renderer_info");
          milestones.gpu = ext
            ? this.getParameter(ext.UNMASKED_RENDERER_WEBGL)
            : "unknown";
          requestAnimationFrame(() => (milestones.visible = performance.now()));
        }
        gl[name] = draw;
        return draw.apply(this, args);
      };
    }
    for (const name of [
      "compileShader",
      "linkProgram",
      "getProgramParameter",
      "bufferData",
      "bufferSubData",
      "texImage2D",
      "texSubImage2D",
      "generateMipmap",
      "texStorage2D",
    ]) {
      const original = gl[name];
      gl[name] = function (...args) {
        const t = performance.now(),
          out = original.apply(this, args);
        const len = performance.now() - t;
        if (len > 0)
          m[
            /Shader|Program/.test(name)
              ? "shader"
              : name.startsWith("buffer")
                ? "buffer"
                : "texture"
          ].push(len);
        return out;
      };
    }
  });
  await p.goto(
    "http://127.0.0.1:5173/?bench" +
      (label.includes("Baked")
        ? "&baked"
        : label.endsWith("Off")
          ? "&activity=off"
          : ""),
  );
  const cold = await p.evaluate(async () => {
    while (!window.rideTest?.stats().ready)
      await new Promise(requestAnimationFrame);
    return performance.now();
  });
  await p.evaluate(() => (window.metrics.warm = window.metrics.frame.length));
  const start = await p.evaluate(() => window.rideTest.stats());
  const testEast = label.startsWith("east");
  const circuit = [
    [2954, 395],
    [3118, 317],
    [3291, 248],
    [3409, 200],
    [3291, 248],
    [3118, 317],
    [2954, 395],
  ];
  let step = 0,
    prev;
  for (const point of testEast
    ? [...circuit, ...circuit.slice(1), ...circuit.slice(1)]
    : [
        [490, -410],
        [540, -400],
        [765, -300],
        [840, -230],
        [1100, -108],
        [-130, 22],
      ]) {
    await p.evaluate(([x, z]) => window.rideTest.visit(x, z), point);
    await p.waitForFunction(() => window.rideTest.stats().ready);
    await p.waitForTimeout(400);
    if (testEast && step === 2)
      await p.screenshot({ path: "data/" + label + "-view.png" });
    if (testEast && ++step === circuit.length)
      prev = await p.evaluate(() => {
        const m = window.metrics;
        window.coldMetrics = structuredClone(m);
        for (const k of Object.keys(m)) m[k] = [];
        m.warm = 0;
        return window.rideTest.stats();
      });
  }
  if (testEast) {
    const now = await p.evaluate(() => window.rideTest.stats());
    console.log(
      "Warm jobs / cached",
      now.requests - prev.requests,
      now.hits - prev.hits,
    );
  }
  await p.keyboard.down("w");
  await p.waitForTimeout(5500);
  await p.keyboard.up("w");
  const m = await p.evaluate(() => window.metrics);
  const done = new Promise((resolve) =>
    cdp.once("Tracing.tracingComplete", resolve),
  );
  await cdp.send("Tracing.end");
  await done;
  m.gc = events.filter((e) => e.dur).map((e) => e.dur / 1000);
  m.afterLoad = m.frame.slice(m.warm);
  delete m.warm;
  const summary = {
    cold: Math.round(cold),
    spawnP95: Math.round(start.tileP95),
  };
  for (const [k, a] of Object.entries(m)) {
    const v = [...a].sort((a, b) => a - b);
    summary[k] = [
      v.length,
      ...[0.5, 0.95, 0.99, 1].map(
        (n) => +(v[Math.ceil(n * v.length) - 1] || 0).toFixed(2),
      ),
    ];
  }
  console.log(label, summary);
  mkdirSync("data", { recursive: true });
  writeFileSync(
    "data/" + label + "-46.json",
    JSON.stringify({
      summary,
      network,
      start,
      milestones: await p.evaluate(() => window.milestones),
      m,
      cold: await p.evaluate(() => window.coldMetrics),
      stats: await p.evaluate(() => window.rideTest.stats()),
      heap: await cdp.send("Runtime.getHeapUsage"),
    }),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
