import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
const points = new Map();
for (let i = 12; i <= 14; i++)
  for (let j = -3; j < 1; j++) {
    const { roads } = JSON.parse(
      readFileSync("public/city/" + i + "_" + j + ".json"),
    );
    for (const [x, z, u, v, , name] of roads)
      if (name === "KG 17 Avenue" && x >= 3130) {
        points.set(x, z);
        points.set(u, v);
      }
  }
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("unavailable"))
      errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:5191/?bench&arena=ride");
  await p.waitForFunction(
    () =>
      window.rideTest?.stats().ready &&
      performance
        .getEntriesByType("resource")
        .some((e) => e.name.includes("precinct.glb")),
  );
  await p.waitForSelector('body[data-photo=ready]');await p.waitForTimeout(3500);
  const state = await p.evaluate(
    async (pts) => {
      const api = window.rideTest,
        canvas = document.querySelector("canvas:not(#map)");
      const active = new Set();
      const key = (code, on) => {
        if (on === active.has(code)) return;
        if (on) active.add(code);
        else active.delete(code);
        dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code }));
      };
      const recorder = new MediaRecorder(canvas.captureStream(25), {
        mimeType: "video/webm;codecs=vp8",
        videoBitsPerSecond: 5000000,
      });
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const done = new Promise(
        (resolve) =>
          (recorder.onstop = () => {
            const reader = new FileReader();
            reader.onload = () => {
              window.movie = reader.result.split(",")[1];
              resolve();
            };
            reader.readAsDataURL(new Blob(chunks));
          }),
      );
      const zAt = (x) => {
        const i = pts.findIndex((t) => t[0] > x);
        if (i < 1) return pts.at(-1)[1];
        const [a, b] = pts[i - 1],
          [c, d] = pts[i];
        return b + ((d - b) * (x - a)) / (c - a);
      };
      const log = [],
        start = performance.now();
      recorder.start();
      await new Promise((resolve) =>
        requestAnimationFrame(function frame(t) {
          const { x, z, yaw, speed, distance, errors } = api.stats(),
            target = x + 5;
          const a = Math.atan2(x - target, z - zAt(target)) - yaw,
            angle = Math.atan2(Math.sin(a), Math.cos(a));
          key("KeyA", angle > 0.028);
          key("KeyD", angle < -0.028);
          key("KeyW", speed < 6.95);
          key("KeyS", speed > 7.5);
          if ((t - start) / 1000 >= log.length)
            log.push([x, z, speed, distance, errors, Math.abs(z - zAt(x))]);
          if (t - start >= 77000) resolve();
          else requestAnimationFrame(frame);
        }),
      );
      recorder.stop();
      await done;
      return {
        duration: performance.now() - start,
        log,
        final: api.stats(),
        bytes: window.movie.length,
      };
    },
    [...points].sort((a, b) => a[0] - b[0]),
  );
  console.log(
    state.duration,
    state.final.distance,
    state.final.x,
    state.final.z,
    state.bytes,
    errors.slice(0, 2),
  );
  writeFileSync("data/geoRide691.json", JSON.stringify(state));
  assert.deepEqual(errors, []);
  assert(state.final.distance > 350 && state.final.errors === 0);
  const parts = [];
  for (let i = 0; i < state.bytes; i += 1000000)
    parts.push(await p.evaluate((i) => window.movie.slice(i, i + 1000000), i));
  writeFileSync("data/geoRide691.webm", Buffer.from(parts.join(""), "base64"));
} finally {
  await browser.close();
}
