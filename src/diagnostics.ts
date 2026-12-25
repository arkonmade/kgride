import type { WebGLRenderer } from "three";
import type { world } from "./world";
export function diagnostics(
  renderer: WebGLRenderer,
  status: ReturnType<typeof world>["status"],
) {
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
