import type { WebGLRenderer } from "three";
import type { world } from "./world";
export function diagnostics(
  renderer: WebGLRenderer,
  status: ReturnType<typeof world>["status"],
  activity: { cpu: number; cars: number; people: number },
) {
  const record = reviewMode ? review(renderer, status, activity) : null;
  const panel = document.createElement("pre");
  panel.style.cssText =
    "position:fixed;top:72px;right:12px;background:#0a191ee8;color:#d6f9cd;padding:10px;border-radius:9px;pointer-events:none;font:12px monospace;z-index:10";
  panel.hidden = !new URLSearchParams(location.search).has("perf");
  document.body.append(panel);
  addEventListener("keydown", (e) => {
    if (e.code === "KeyP" && !e.repeat) panel.hidden = !panel.hidden;
  });
  let last = 0,
    next = 0;
  const samples: number[] = [];
  return (now: number) => {
    record?.(now);
    if (panel.hidden) {
      last = 0;
      return;
    }
    if (last) samples.push(now - last);
    last = now;
    if (samples.length > 120) samples.shift();
    if (now < next || !samples.length) return;
    next = now + 500;
    const mean = samples.reduce((a, b) => a + b) / samples.length,
      p95 = [...samples].sort((a, b) => a - b)[
        Math.floor(samples.length * 0.95)
      ];
    const { render, memory } = renderer.info,
      t = status();
    panel.textContent = [
      Math.round(1000 / mean) +
        " fps  " +
        mean.toFixed(1) +
        " ms  p95 " +
        p95.toFixed(1),
      render.calls + " draws  " + render.triangles + " triangles",
      memory.geometries + " geometries  " + memory.textures + " textures",
      t.count + " tiles  " + t.waiting + " pending  " + t.errors + " failures",
      "Tile " +
        t.latency.toFixed(0) +
        " ms  p95 " +
        t.tileP95.toFixed(0) +
        " ms",
    ].join("\n");
  };
}

const reviewMode = new URLSearchParams(location.search).get("diagnose") === "1";
const faults = { script: 0, rejection: 0, context: 0, activityRetries: 0 };
if (reviewMode) {
  addEventListener("error", () => faults.script++);
  addEventListener("unhandledrejection", () => faults.rejection++);
}

function review(
  renderer: WebGLRenderer,
  status: ReturnType<typeof world>["status"],
  activity: { cpu: number; cars: number; people: number },
) {
  const button = document.createElement("button");
  button.id = "exportDiagnostics";
  button.textContent = "Save diagnostics locally";
  document.getElementById("resume")!.before(button);
  renderer.domElement.addEventListener(
    "webglcontextlost",
    () => faults.context++,
  );
  addEventListener("activityretry", () => faults.activityRetries++);
  const summary = () => {
    const samples: number[] = [];
    let n = 0,
      max = 0,
      over50 = 0,
      over100 = 0;
    return {
      add(ms: number) {
        samples[n++ % 3600] = ms;
        max = Math.max(max, ms);
        if (ms > 50) over50++;
        if (ms > 100) over100++;
      },
      report() {
        const a = [...samples].sort((a, b) => a - b);
        const q = (f: number) =>
          a.length ? +a[Math.ceil(f * a.length) - 1].toFixed(2) : null;
        return {
          n,
          window: a.length,
          p50: q(0.5),
          p95: q(0.95),
          p99: q(0.99),
          max: +max.toFixed(2),
          over50,
          over100,
        };
      },
    };
  };
  const frames = summary(),
    cpu = summary();
  let previous = 0,
    next = 0,
    readyMs: number | null = null,
    rideMs: number | null = null,
    hidden = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hidden++;
  });
  const peak = {
    calls: 0,
    triangles: 0,
    textures: 0,
    geometries: 0,
    cars: 0,
    people: 0,
  };
  const counts = () => ({
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    textures: renderer.info.memory.textures,
    geometries: renderer.info.memory.geometries,
    cars: activity.cars,
    people: activity.people,
  });
  const browser =
    navigator.userAgent.match(/Edg(?:A|iOS)?\/\d+/) ??
    navigator.userAgent.match(
      /(EdgA?|Firefox|FxiOS|CriOS|Chrome|Version)\/(\d+)/,
    );
  const nav = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const kind = nav?.type === "reload" ? "reload" : "navigation";
  const prior = () => {
    try {
      const value = Number(sessionStorage.getItem("kgReady"));
      return value > 0 && Number.isFinite(value) ? value : null;
    } catch {
      return null;
    }
  };
  const previousReadyMs = prior();
  button.onclick = () => {
    const { requests, hits, errors, retrying, count, waiting, tileP95 } =
      status();
    const report = {
      version: "6.8-review",
      browser: browser?.[0] ?? "other",
      touch: navigator.maxTouchPoints > 0,
      webgl2: renderer.capabilities.isWebGL2,
      gzip: typeof DecompressionStream !== "undefined",
      graphics: (document.getElementById("quality") as HTMLSelectElement).value,
      density: (document.getElementById("activity") as HTMLSelectElement).value,
      ratio: +renderer.getPixelRatio().toFixed(2),
      shadows: renderer.shadowMap.enabled,
      loading: { kind, previousReadyMs, readyMs, rideMs },
      framesMs: frames.report(),
      activityMs: cpu.report(),
      tiles: { requests, hits, errors, retrying, count, waiting, tileP95 },
      current: counts(),
      peak,
      hidden,
      faults,
    };
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
    );
    link.download = "kgride-review.json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
  return (now: number) => {
    if (previous) frames.add(now - previous);
    previous = now;
    if (document.body.dataset.mode === "riding") {
      rideMs ??= Math.round(performance.now());
      cpu.add(activity.cpu);
    }
    if (readyMs === null && status().ready) {
      readyMs = Math.round(performance.now());
      try {
        sessionStorage.setItem("kgReady", String(readyMs));
      } catch {}
    }
    if (now >= next) {
      const c = counts();
      for (const key of Object.keys(c) as (keyof typeof c)[])
        peak[key] = Math.max(peak[key], c[key]);
      next = now + 500;
    }
  };
}
