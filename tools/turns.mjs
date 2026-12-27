import { chromium } from "playwright-core";
import { film } from "./film.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 680 } });
  await p.goto("http://127.0.0.1:5173/?practice&bench&activity=off");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  const key = p.keyboard;
  await film(p, "turns", async () => {
    for (const id of ["cycle", "moto"]) {
      if (id === "moto") {
        await key.press("r");
        await p.click("#pause");
        await p.getByText(/Switch ride/).click();
        await p.click("#pick-moto");
        await p.click("#resume");
        await key.press("c");
      }
      await key.down("w");
      await p.waitForFunction(() => rideTest.stats().speed >= 7);
      await key.up("w");
      await p.screenshot({ path: "data/recovery-" + id + "-eye.png" });
      await key.press("c");
      await key.down("s");
      await p.waitForFunction(() => rideTest.stats().speed < 2.5);
      await key.up("s");
      const start = await p.evaluate(() => rideTest.stats());
      await key.down("a");
      await p.waitForFunction(
        (a) => rideTest.stats().yaw > a + 1.25,
        start.yaw,
      );
      await p.screenshot({ path: "data/recovery-" + id + "-turn.png" });
      await p.waitForFunction(
        (a) => rideTest.stats().yaw > a + 3.02,
        start.yaw,
      );
      await key.up("a");
      await p.waitForTimeout(300);
      const end = await p.evaluate(() => rideTest.stats());
      console.log(id, end.yaw - start.yaw, end.distance - start.distance);
      assert(end.yaw - start.yaw > 3 && end.distance > start.distance + 0.5);
      await key.down("w");
      await p.waitForTimeout(1100);
      await key.up("w");
      await key.down("s");
      await p.waitForTimeout(1100);
      await key.up("s");
    }
  });
} finally {
  await b.close();
}
