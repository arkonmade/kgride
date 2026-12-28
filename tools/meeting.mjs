import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import WS from "ws";
import { once } from "node:events";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const vehicle = process.argv.includes("--car") ? "car" : "moto";
const peers = [],
  points = [];
try {
  const page = await b.newPage();
  await page.goto("http://127.0.0.1:5173/?bench&activity=off");
  await page.waitForFunction(() => window.rideTest?.stats().ready);
  let code = "";
  for (let i = 0; i < 8; i++) {
    const ws = new WS("ws://127.0.0.1:4182/meet", {
      origin: "http://127.0.0.1:4182",
    });
    peers.push(ws);
    await once(ws, "open");
    ws.send(JSON.stringify([code, "Lane" + i, vehicle]));
    const { key, spawn } = JSON.parse((await once(ws, "message"))[0]);
    code = key;
    points.push(spawn);
  }
  const result = await page.evaluate(
    async ({ poses, vehicle }) => {
      const { carContact } = await import("/src/handling.ts");
      return poses.map(([x, z, yaw]) => {
        const samples = [-0.98, 0, 0.98].map((d) =>
          rideTest.surface(x + Math.sin(yaw) * d, z + Math.cos(yaw) * d),
        );
        return [
          samples.every((p) => !p.blocked && Number.isFinite(p.y)) &&
            (vehicle !== "car" ||
              !carContact(x, z, yaw, (a, b) => rideTest.surface(a, b).blocked)),
          Math.abs(samples[0].y - samples[2].y) / 1.96,
        ];
      });
    },
    { poses: points, vehicle },
  );
  const space = Math.min(
    ...points.flatMap(([x, z], i) =>
      points.slice(i + 1).map(([u, v]) => Math.hypot(u - x, v - z)),
    ),
  );
  console.log(result, "min separation", space);
  assert(space > 3 && result.every(([clear, g]) => clear && g < 0.2));
} finally {
  peers.forEach((s) => s.close());
  await b.close();
}
