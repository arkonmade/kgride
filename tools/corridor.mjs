import { chromium } from "playwright-core";
import { createServer } from "vite";
import {
  readFileSync,
  writeFileSync,
  appendFileSync,
  mkdirSync,
} from "node:fs";
import assert from "node:assert/strict";
const film = process.argv.includes("--film");
const route = process.argv.find((a) => a.startsWith("--route="))?.slice(8);
const extended = !!route || process.argv.includes("--city");
const file = route ? "data/" + route + ".webm" : "data/kg2.webm";
const profile = extended && process.argv.includes("--profile");
if (route && !["north", "east", "west"].includes(route))
  throw Error("Unknown route");
const phase6 = process.argv.includes("--phase6"),
  solo = phase6 && process.argv.includes("--solo");
const duration = solo
  ? 421
  : process.argv.includes("--district")
    ? 901
    : extended
      ? 1801
      : 901;
const integrated = phase6 || process.argv.includes("--phase5");
const run47 = integrated || process.argv.includes("--phase47");
const mode = film ? "video" : profile ? "profile" : extended ? "city" : "soak";
mkdirSync("data", { recursive: true });
const path = new Map();
for (const key of ["-1_-1", "-1_0"]) {
  for (const [x, z, X, Z, , name] of JSON.parse(
    readFileSync("public/world/" + key + ".json"),
  ).roads) {
    if (name === "KG 2 Avenue" && z >= -208.03 && Z <= 195.99 && Z > z) {
      path.set(z, x);
      path.set(Z, X);
    }
  }
}
const pilot = [...path].sort((a, b) => a[0] - b[0]);
assert.equal(pilot.length, 15);
const points = route
  ? JSON.parse(readFileSync("tools/" + route + ".json", "utf8"))
  : extended
    ? [
        [491.78, -436.69],
        [562.12, -410.69],
        [583.59, -402.89],
        [601.62, -394.58],
        [672.53, -357.68],
        [707.41, -334.79],
        [714.1, -330.06],
        [744.6, -307.79],
        [817.22, -245.22],
        [839.53, -226.77],
        [857.3, -213.58],
      ]
    : pilot;
const server = await createServer({
  server: {
    host: "127.0.0.1",
    port: run47
      ? route === "east"
        ? 5182
        : 5181
      : film
        ? 5175
        : profile
          ? 5176
          : 5174,
    strictPort: true,
    hmr: false,
    watch: null,
    open: false,
  },
  cacheDir: "data/vite-" + mode + (run47 ? route : ""),
});
await server.listen();
const browser = await chromium.launch({
  channel: "msedge",
  args: [
    "--enable-unsafe-swiftshader",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
  ],
});
try {
  const p = await browser.newPage({
    viewport: film ? { width: 1280, height: 720 } : { width: 640, height: 400 },
  });
  // Never let a dev-server websocket reconnection reload a recorded ride.
  await p.routeWebSocket(/^ws:\/\/127\.0\.0\.1:\d+\//, () => {});
  const gaps = [];
  let tick = Date.now();
  const heartbeat = setInterval(() => {
    const now = Date.now();
    if (now - tick > 4000) gaps.push([tick, now]);
    tick = now;
  }, 500);
  heartbeat.unref();
  await p.exposeFunction("checkGap", async (t, ms) => {
    await new Promise((r) => setTimeout(r, 700));
    return gaps.some(([a, b]) => a < t && b > t - ms && b - a > ms * 0.8);
  });
  const errors = [];
  const cdp = await p.context().newCDPSession(p);
  let assetBytes = 0,
    assetCount = 0;
  if (profile) {
    await cdp.send("Performance.enable");
    p.on("response", async (response) => {
      if (!/\/(world|city)\/.*\.(json|bin)$/.test(response.url())) return;
      const size = await response.headerValue("content-length");
      assetBytes += Number(size) || 0;
      assetCount++;
    });
  }
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.error(m.text());
      errors.push(m.text());
    }
  });
  await p.exposeFunction("chunk", (s) =>
    appendFileSync(file, Buffer.from(s, "base64")),
  );
  if (film) writeFileSync(file, "");
  const processInfo = phase6 ? await browser.newBrowserCDPSession() : null;
  const log =
    "data/" +
    (route || "") +
    mode +
    (phase6
      ? solo
        ? "6solo"
        : "6"
      : integrated
        ? "5"
        : run47
          ? "47"
          : extended
            ? "4"
            : "22") +
    ".jsonl";
  writeFileSync(log, "");
  await p.exposeFunction("report", async (stats) => {
    if (profile) {
      const { metrics } = await cdp.send("Performance.getMetrics");
      const m = Object.fromEntries(
        metrics.map(({ name, value }) => [name, value]),
      );
      Object.assign(stats, {
        assetBytes,
        assetCount,
        taskSeconds: m.TaskDuration,
        scriptSeconds: m.ScriptDuration,
        heap: m.JSHeapUsedSize,
      });
    }

    if (processInfo) {
      const processes = (await processInfo.send("SystemInfo.getProcessInfo"))
        .processInfo;
      stats.processCpu = processes.map(({ type, cpuTime }) => [type, cpuTime]);
      if (
        process.platform === "win32" &&
        Math.round(stats.seconds) % 120 === 30
      ) {
        const ids = processes
          .map((p) => Number(p.id))
          .filter(Number.isSafeInteger);
        const { execFile } = await import("node:child_process");
        const sample = Math.round(stats.seconds);
        execFile(
          "powershell.exe",
          [
            "-NoProfile",
            "-Command",
            "Get-Process -Id " +
              ids.join(",") +
              " -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum | Select-Object -ExpandProperty Sum",
          ],
          { windowsHide: true },
          (err, out) => {
            if (!err && Number(out))
              appendFileSync(
                log + ".memory",
                JSON.stringify([sample, Number(out)]) + "\n",
              );
          },
        );
      }
    }
    appendFileSync(log, JSON.stringify(stats) + "\n");
    console.log(
      mode,
      Math.round(stats.seconds),
      Math.round(stats.distance),
      stats.tiles,
      stats.turns,
      stats.p95,
    );
  });
  await p.goto(server.resolvedUrls.local[0] + "?bench");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  await p.evaluate(
    ([z, x]) => window.rideTest.visit(x, z),
    extended ? [...points[0]].reverse() : points[0],
  );
  await p.waitForFunction(() => window.rideTest.stats().ready);
  await p.waitForTimeout(1800);
  const result = await p.evaluate(
    async ({ points, film, extended, duration }) => {
      let longTasks = 0;
      const gaps = [],
        tasks = [],
        spikes = [];
      let timer = performance.now();
      setInterval(() => {
        const now = performance.now();
        if (now - timer > 145)
          gaps.push([
            Math.round(performance.timeOrigin + now),
            Math.round(now - timer),
          ]);
        timer = now;
      }, 50);
      new PerformanceObserver((list) => {
        for (const e of list.getEntries())
          tasks.push([
            Math.round(performance.timeOrigin + e.startTime),
            Math.round(e.duration),
          ]);
      }).observe({ type: "longtask" });
      new PerformanceObserver(
        (l) => (longTasks += l.getEntries().length),
      ).observe({ type: "longtask" });
      performance.setResourceTimingBufferSize(5000);
      const api = window.rideTest;
      const active = new Set();
      function key(code, on) {
        if (active.has(code) === on) return;
        if (on) active.add(code);
        else active.delete(code);
        window.dispatchEvent(
          new KeyboardEvent(on ? "keydown" : "keyup", { code }),
        );
      }
      function xAt(z) {
        const i = Math.max(
          1,
          points.findIndex(([b]) => b >= z),
        );
        const [a, x] = points[i - 1],
          [b, y] = points[i];
        return x + ((y - x) * (z - a)) / (b - a);
      }
      let recorder,
        done,
        queue = Promise.resolve();
      if (film) {
        const stream = document.querySelector("canvas").captureStream(30);
        recorder = new MediaRecorder(stream, {
          mimeType: "video/webm;codecs=vp8",
          videoBitsPerSecond: 5500000,
        });
        recorder.ondataavailable = (e) => {
          queue = queue.then(async () => {
            const bytes = new Uint8Array(await e.data.arrayBuffer());
            let s = "";
            for (let k = 0; k < bytes.length; k += 16384)
              s += String.fromCharCode(...bytes.subarray(k, k + 16384));
            await window.chunk(btoa(s));
          });
        };
        done = new Promise((resolve) => (recorder.onstop = resolve));
        recorder.start(1000);
      }
      const finish = await new Promise((resolve) => {
        const start = performance.now();
        let dir = 1,
          turns = 0,
          frames = 0,
          tiles = 0,
          prev = start,
          last = start,
          reportAt = 30000,
          old = "",
          previousDistance = 0,
          minSpeed = 100,
          maxError = 0;
        const times = [],
          tileTimes = [];
        addEventListener("tileTiming", (e) => tileTimes.push(e.detail.tile));
        let stalls = 0,
          over50 = 0;
        const costs = [];
        function summarize() {
          const samples = tileTimes.splice(0).sort((a, b) => a - b);
          return [
            samples.length,
            ...[0.5, 0.95, 0.99].map(
              (q) => samples[Math.ceil(samples.length * q) - 1] ?? null,
            ),
          ];
        }
        let suspended = 0;
        async function frame(now) {
          if (
            now - prev > 5000 &&
            (await window.checkGap(Date.now(), now - prev))
          ) {
            suspended += now - prev;
            prev = now;
            last = now;
          }

          const state = api.stats(),
            { yaw, speed, distance, center } = state,
            x = extended ? state.z : state.x,
            z = extended ? state.x : state.z;
          const lo = points[0][0],
            hi = points.at(-1)[0];
          const ms = now - start - suspended;
          if (old && old !== center) tiles++;
          old = center;
          frames++;
          costs.push(state.activity?.cpu ?? 0);
          if (now - prev > 50) over50++;
          if (now - prev > 100) stalls++;
          if (now - prev > 100)
            spikes.push([
              Math.round(performance.timeOrigin + now),
              Math.round(now - prev),
              state.activity?.cpu,
              state.waiting,
            ]);
          times.push(now - prev);
          prev = now;
          if (distance > previousDistance + 0.2) {
            last = now;
            previousDistance = distance;
          }
          if (ms > 4000) minSpeed = Math.min(minSpeed, speed);
          const end = film ? z >= hi - 0.25 : ms >= duration * 1000;
          const failed =
            times.at(-1) > 5000 || now - last > 6000 || state.errors > 0;
          if (ms >= reportAt || end || failed) {
            times.sort((a, b) => a - b);
            costs.sort((a, b) => a - b);
            const report = {
              gaps: gaps.splice(0),
              tasks: tasks.splice(0),
              spikes: spikes.splice(0),
              over50,
              cpu95: costs[Math.floor(costs.length * 0.95)],
              ...state,
              tileWindow: summarize(),
              stalls,
              suspended,
              longTasks,
              heap: performance.memory?.usedJSHeapSize,
              transfer: performance
                .getEntriesByType("resource")
                .reduce((a, r) => a + r.transferSize, 0),
              seconds: ms / 1000,
              tiles,
              turns,
              frames,
              minSpeed,
              maxError,
              p99: times[Math.floor(times.length * 0.99)],
              p50: times[Math.floor(times.length * 0.5)],
              p95: times[Math.floor(times.length * 0.95)],
              maxFrame: times.at(-1),
              finished: end && !failed,
            };
            window.reporting = window.report(report);
            reportAt += 30000;
            times.length = 0;
            costs.length = 0;
            if (end || failed) {
              resolve(report);
              return;
            }
          }
          if (!film && (dir > 0 ? z > hi - 14 : z < lo + 14)) {
            dir = -dir;
            turns++;
          }
          const target = Math.min(hi, Math.max(lo, z + dir * 7));
          const angle =
            (extended
              ? Math.atan2(z - target, x - xAt(target))
              : Math.atan2(x - xAt(target), z - target)) - yaw;
          const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
          const error = Math.abs(delta);
          const nearEnd = !film && (dir > 0 ? z > hi - 28 : z < lo + 28);
          const limit =
            nearEnd || error > 0.7 ? 1.05 : error > 0.34 ? 3.6 : film ? 7.3 : 8;
          key("KeyW", speed < limit);
          key("KeyS", speed > limit + 0.45);
          key("KeyA", delta > 0.04);
          key("KeyD", delta < -0.04);
          if (z >= lo && z <= hi)
            maxError = Math.max(maxError, Math.abs(x - xAt(z)));
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      if (recorder) {
        recorder.stop();
        await done;
        await queue;
      }
      await window.reporting;
      return finish;
    },
    { points, film, extended, duration },
  );
  console.log(result);
  assert.deepEqual(errors, []);
  assert(result.finished);
  if (!film)
    assert(
      result.seconds >= duration - 1 &&
        result.tiles >= 10 &&
        result.minSpeed > 0,
    );
} finally {
  await browser.close();
  await server.close();
}
