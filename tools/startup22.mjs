import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  await p.addInitScript(() => {
    const Native = window.Worker;
    window.profile = [];
    window.Worker = class extends Native {
      constructor(...args) {
        super(...args);
        this.addEventListener("message", ({ data }) => {
          if (data.stages)
            window.profile.push({
              time: performance.now(),
              ...data.stages,
              paint: data.paintMs,
            });
        });
      }
    };
  });
  await p.goto("http://127.0.0.1:5173/?bench");
  await p.waitForFunction(() => window.rideTest?.stats().ready);
  console.log(
    await p.evaluate(() => {
      const phases = [
        "queue",
        "network",
        "decode",
        "terrain",
        "build",
        "roads",
        "paint",
      ];
      return {
        tiles: profile.length,
        bootstrap: performance
          .getEntriesByType("resource")
          .find((x) => x.name.endsWith("bootstrap.bin"))?.responseEnd,
        first: profile[0]?.time,
        last: profile.at(-1)?.time,
        ready: performance.now(),
        totals: Object.fromEntries(
          phases.map((k) => [
            k,
            Math.round(profile.reduce((n, v) => n + v[k], 0)),
          ]),
        ),
      };
    }),
  );
  for (const wrong of [false, true]) {
    const c = await b.newPage();
    await c.routeWebSocket("**/meet", (ws) => {
      ws.onMessage(() =>
        wrong ? ws.send(JSON.stringify({ key: "DIFFERENT" })) : ws.close(),
      );
    });
    await c.goto("http://127.0.0.1:4182/?meet=join#123456789012345678");
    await c.click("#connect");
    await c.waitForFunction(() =>
      document.querySelector("#notice").textContent.includes("failed"),
    );
    const msg = await c.innerText("#notice");
    assert.match(msg, wrong ? /Different session/ : /unreachable/);
    assert(await c.isHidden("#online"));
    console.log(msg);
    await c.screenshot({
      path: "data/discover-" + (wrong ? "mismatch" : "unreachable") + ".png",
    });
    await c.close();
  }
} finally {
  await b.close();
}
