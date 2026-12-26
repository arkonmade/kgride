import { createServer } from "vite";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const vite = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { compile } = await vite.ssrLoadModule("/src/staticMesh.ts");
  const { compact } = await vite.ssrLoadModule("/src/compact.ts");
  const { baseGrid, refine, sampler } =
    await vite.ssrLoadModule("/src/elevation.ts");
  const map = JSON.parse(readFileSync("public/city/map.json"));
  const grid = baseGrid(map.grid, map.edges);
  let before = 0,
    after = 0;
  for (const key of [
    "-1_0",
    "-1_-1",
    "11_1",
    "12_1",
    "13_0",
    "14_-1",
    "-2_-7",
  ]) {
    const [x, z] = key.split("_").map((n) => n * 250);
    const payload = JSON.parse(
      readFileSync(
        "public/" + (x === -250 ? "world" : "city") + "/" + key + ".json",
      ),
    );
    refine(grid, x, z, payload.relief);
    for (const level of [0, 1]) {
      const original = compile(payload, x, z, level, sampler(grid));
      const packed = compact(structuredClone(original));
      after += packed.index?.byteLength ?? 0;
      for (const field of ["position", "normal", "color", "finishId"]) {
        const a = original[field],
          b = packed[field],
          stride = field === "finishId" ? 1 : 3;
        before += a.byteLength;
        after += b.byteLength;
        for (let i = 0; i < a.length; i++) {
          const v = Math.floor(i / stride);
          if (a[i] !== b[(packed.index?.[v] ?? v) * stride + (i % stride)])
            assert.fail(key + " " + field + " " + i);
        }
      }
    }
  }
  console.log({ before, after });
  assert(after < before);
} finally {
  await vite.close();
}
