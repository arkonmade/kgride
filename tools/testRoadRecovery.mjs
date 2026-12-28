import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({ viewport: { width: 980, height: 600 } });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5173/?bench&collisions");
  const ready = () =>
    page.waitForFunction(() => window.rideTest?.stats().ready);
  await ready();
  await page.evaluate(() =>
    window.rideTest.visit(123.4, 328.2, Math.atan2(-23.16, -9.12)),
  );
  await ready();
  await page.evaluate(() => {
    const canvas = [...document.querySelectorAll("canvas")].sort(
      (a, b) => b.width * b.height - a.width * a.height,
    )[0];
    const recorder = new MediaRecorder(canvas.captureStream(20));
    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);
    window.finishRecording = () =>
      new Promise((resolve) => {
        recorder.onstop = async () =>
          resolve(
            Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())),
          );
        recorder.stop();
      });
    recorder.start();
  });
  await page.keyboard.down("w");
  const panel = page.locator("#road-alert");
  await panel.getByText("Restricted road").waitFor();
  await page.keyboard.up("w");
  const stats = () => page.evaluate(() => window.rideTest.stats());
  const end = await stats();
  assert.equal(end.speed, 0);
  await page.screenshot({ path: "data/rcA-stop.png" });
  await panel.getByRole("button", { name: "Back up" }).click();
  const pose = await stats();
  const delta = Math.hypot(end.x - pose.x, end.z - pose.z);
  console.log({ delta, x: end.x, z: end.z, errors });
  assert(delta >= 2 && delta < 6);
  assert.equal(pose.speed, 0);
  assert(
    !(await page.evaluate(
      ({ x, z }) => window.rideTest.surface(x, z).blocked,
      pose,
    )),
  );
  await page.screenshot({ path: "data/rcA-recovered.png" });
  writeFileSync(
    "data/rcA.webm",
    Buffer.from(await page.evaluate(() => window.finishRecording())),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
