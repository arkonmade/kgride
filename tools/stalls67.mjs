import { chromium } from "playwright-core";
import { preview } from "vite";
import { writeFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const server = await preview({
  build: { outDir: "data/rc2" },
  preview: { host: "127.0.0.1", port: 4197, strictPort: true },
});
async function measure(count) {
  const browsers = [];
  const samples = [],
    nodeGaps = [];
  let old = Date.now();
  const beat = setInterval(() => {
    const now = Date.now();
    if (now - old > 145) nodeGaps.push([now, now - old]);
    old = now;
  }, 50);
  try {
    const pages = await Promise.all(
      Array.from({ length: count }, async () => {
        const b = await chromium.launch({
          channel: "msedge",
          args: ["--enable-unsafe-swiftshader"],
        });
        browsers.push(b);
        const p = await b.newPage({ viewport: { width: 640, height: 400 } });
        await p.goto(server.resolvedUrls.local[0]);
        await p.click("#land");
        await p.waitForSelector('#activity[data-ready="true"]', {
          state: "attached",
        });
        await p.keyboard.down("w");
        await p.waitForTimeout(3500);
        await p.keyboard.up("w");
        return p;
      }),
    );
    const sessions = await Promise.all(
      browsers.map((b) => b.newBrowserCDPSession()),
    );
    const measureMemory = async () => {
      const ids = (
        await Promise.all(
          sessions.map((s) => s.send("SystemInfo.getProcessInfo")),
        )
      )
        .flatMap((r) => r.processInfo.map((i) => Number(i.id)))
        .filter(Number.isSafeInteger);
      const cmd =
        "$ids=@(" +
        ids.join(",") +
        "); (Get-Process -Id $ids -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum; Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUProcessMemory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^pid_([0-9]+)_' -and $ids -contains [int]$Matches[1] } | Measure-Object DedicatedUsage,SharedUsage -Sum | Select-Object -ExpandProperty Sum";
      const out = await promisify(execFile)(
        "powershell.exe",
        ["-NoProfile", "-Command", cmd],
        { windowsHide: true, timeout: 15000 },
      ).catch((e) => e);
      samples.push([Date.now(), out.stdout?.trim().split(/\s+/).map(Number)]);
    };
    const readings = pages.map((p) =>
      p.evaluate(async () => {
        const gaps = [],
          spikes = [],
          times = [],
          tasks = [];
        let tick = performance.now(),
          last = tick;
        const timer = setInterval(() => {
          const n = performance.now();
          if (n - tick > 145) gaps.push([Date.now(), n - tick]);
          tick = n;
        }, 50);
        new PerformanceObserver((l) =>
          tasks.push(
            ...l
              .getEntries()
              .map((e) => [performance.timeOrigin + e.startTime, e.duration]),
          ),
        ).observe({ type: "longtask" });
        await new Promise((resolve) => {
          const start = performance.now();
          function frame(t) {
            if (t > last) {
              times.push(t - last);
              if (t - last > 100)
                spikes.push([performance.timeOrigin + t, t - last]);
            }
            last = t;
            if (t - start < 120000) requestAnimationFrame(frame);
            else resolve();
          }
          requestAnimationFrame(frame);
        });
        clearInterval(timer);
        times.sort((a, b) => a - b);
        return {
          frames: times.length,
          p99: times[Math.ceil(times.length * 0.99) - 1],
          max: times.at(-1),
          spikes,
          gaps,
          tasks,
        };
      }),
    );
    for (let i = 0; i < 4; i++) {
      await measureMemory();
      await new Promise((r) => setTimeout(r, 26000));
    }
    const result = { samples, nodeGaps, results: await Promise.all(readings) };
    writeFileSync("data/stalls67-" + count + ".json", JSON.stringify(result));
    console.log(count, JSON.stringify(result).slice(0, 800));
  } finally {
    clearInterval(beat);
    await Promise.all(browsers.map((b) => b.close()));
  }
}
try {
  await measure(1);
  await measure(2);
} finally {
  server.httpServer.close();
}
