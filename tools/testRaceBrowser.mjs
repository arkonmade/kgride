import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  const p = await browser.newPage({ viewport: { width: 1100, height: 740 } });
  let state;
  p.on("websocket", (s) =>
    s.on("framereceived", ({ payload }) => {
      const m = JSON.parse(payload);
      if (m.match) state = m.match;
    }),
  );
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(30000);
  const base = "http://127.0.0.1:4183/";
  await p.goto(base);
  await p.getByText("My profile", { exact: true }).click();
  await p.getByText("Start guest profile").click();
  await p.getByText("Keep this guest profile").waitFor();
  await p.goto(base + "?meet=private");
  await p.selectOption("#modeChoice", "trial");
  await p.click("#connect");
  await p.waitForSelector("#round[open]");
  await p.screenshot({ path: "data/trial-lobby.png" });
  const canvas = p.locator("#round canvas");
  const box = await canvas.boundingBox();
  async function choose(x, z) {
    await canvas.click({
      position: {
        x: ((x + 500) * box.width) / 1000,
        y: ((z + 500) * box.height) / 1000,
      },
    });
  }
  await choose(-73, 159);
  await choose(-130, 22);
  await p.waitForTimeout(500);
  assert.equal(state.race.a, 326);
  await choose(-130, 22);
  await choose(-73, 159);
  await p.waitForTimeout(500);
  assert.equal(state.race.a, 295);
  await p.click("#ready");
  await p.click("#begin");
  await p.waitForSelector("#hunt:visible");
  await p.waitForTimeout(3300);
  await p.keyboard.down("w");
  let steering = "";
  for (let t = 0; t < 270 && state.phase !== "Results"; t++) {
    const [, , , x, z, yaw] = state.visible[0];
    const [u, v] = state.race.gates[state.race.gate];
    const diff = Math.atan2(x - u, z - v) - yaw;
    const angle = Math.atan2(Math.sin(diff), Math.cos(diff));
    const key = Math.abs(angle) < 0.11 ? "" : angle > 0 ? "a" : "d";
    if (key !== steering) {
      if (steering) await p.keyboard.up(steering);
      if (key) await p.keyboard.down(key);
      steering = key;
    }
    if (t === 45) await p.screenshot({ path: "data/trial-driving.png" });
    await p.waitForTimeout(100);
  }
  console.log(
    state.phase,
    state.race.gate,
    state.members,
    state.visible,
    errors,
  );
  await p.screenshot({ path: "data/trial-end.png" });
  assert.equal(state.phase, "Results");
  assert.equal(state.members[0].points, 100);
  await p.goto(base);
  await p.getByText(/Level 1.*Guest/).click();
  await p.getByText(/100 XP.*65 coins/).waitFor();
  await p.screenshot({ path: "data/trial-profile.png" });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
