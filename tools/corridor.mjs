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
const mode = film ? "video" : "soak";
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
const points = [...path].sort((a, b) => a[0] - b[0]);
assert.equal(points.length, 15);
const server = await createServer({
  server: {
    host: "127.0.0.1",
    port: film ? 5175 : 5174,
    strictPort: true,
    hmr: false,
    watch: null,
    open: false,
  },
  cacheDir: "data/vite-" + mode,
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
  const errors = [];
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
    appendFileSync("data/kg2.webm", Buffer.from(s, "base64")),
  );
  if (film) writeFileSync("data/kg2.webm", "");
  const log = "data/" + mode + "22.jsonl";
  writeFileSync(log, "");
  await p.exposeFunction("report", (stats) => {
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
  await p.evaluate(([z, x]) => window.rideTest.visit(x, z), points[0]);
  await p.waitForFunction(() => window.rideTest.stats().ready);
  await p.waitForTimeout(1800);
  const result = await p.evaluate(
    async ({ points, film }) => {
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
        const times = [];
        function frame(now) {
          const state = api.stats(),
            { x, z, yaw, speed, distance, center } = state;
          const ms = now - start;
          if (old && old !== center) tiles++;
          old = center;
          frames++;
          times.push(now - prev);
          prev = now;
          if (distance > previousDistance + 0.2) {
            last = now;
            previousDistance = distance;
          }
          if (ms > 4000) minSpeed = Math.min(minSpeed, speed);
          const end = film ? z >= 195.8 : ms >= 901000;
          const failed = now - last > 6000 || state.errors > 0;
          if (ms >= reportAt || end || failed) {
            times.sort((a, b) => a - b);
            const report = {
              ...state,
              seconds: ms / 1000,
              tiles,
              turns,
              frames,
              minSpeed,
              maxError,
              p95: times[Math.floor(times.length * 0.95)],
              maxFrame: times.at(-1),
              finished: end && !failed,
            };
            window.report(report);
            reportAt += 30000;
            times.length = 0;
            if (end || failed) {
              resolve(report);
              return;
            }
          }
          if (!film && (dir > 0 ? z > 182 : z < -195)) {
            dir = -dir;
            turns++;
          }
          const target = Math.min(195.98, Math.max(-208.02, z + dir * 7));
          const angle = Math.atan2(x - xAt(target), z - target) - yaw;
          const delta = Math.atan2(Math.sin(angle), Math.cos(angle));
          const error = Math.abs(delta);
          const nearEnd = !film && (dir > 0 ? z > 168 : z < -181);
          const limit =
            nearEnd || error > 0.7 ? 1.05 : error > 0.34 ? 3.6 : film ? 7.3 : 8;
          key("KeyW", speed < limit);
          key("KeyS", speed > limit + 0.45);
          key("KeyA", delta > 0.04);
          key("KeyD", delta < -0.04);
          if (z >= -208.02 && z <= 195.98)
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
      return finish;
    },
    { points, film },
  );
  console.log(result);
  assert.deepEqual(errors, []);
  assert(result.finished);
  if (!film)
    assert(result.seconds >= 900 && result.tiles >= 10 && result.minSpeed > 0);
} finally {
  await browser.close();
  await server.close();
}
