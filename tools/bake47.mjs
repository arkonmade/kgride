import { createServer } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
const server = await createServer({
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, hmr: false },
  cacheDir: "data/vite-bake",
});
try {
  const { compile } = await server.ssrLoadModule("/src/staticMesh.ts");
  const { baseGrid, refine, sampler } =
    await server.ssrLoadModule("/src/elevation.ts");
  const map = JSON.parse(readFileSync("public/city/map.json"));
  const grid = baseGrid(map.grid, map.edges);
  mkdirSync("data/baked", { recursive: true });
  const tiles = [];
  let source = 0,
    packed = 0,
    quantized = 0,
    raw = 0;
  for (let i = 9; i <= 15; i++)
    for (let j = -2; j <= 3; j++) {
      const key = i + "_" + j;
      const file = readFileSync("public/city/" + key + ".json");
      source += gzipSync(file).length;
      const tile = JSON.parse(file);
      refine(grid, i * 250, j * 250, tile.relief);
      tiles.push({ i, j, key, tile });
    }
  for (const { i, j, key, tile } of tiles)
    for (const level of [0, 1]) {
      const { walls, garden, paths, position, normal, color, finishId } =
        compile(tile, i * 250, j * 250, level, sampler(grid));
      const meta = Buffer.from(JSON.stringify({ walls, garden, paths }));
      const header = Buffer.alloc(8 + Math.ceil(meta.length / 4) * 4);
      header.writeUInt32LE(meta.length);
      header.writeUInt32LE(finishId.length, 4);
      meta.copy(header, 8);
      const bytes = Buffer.concat([
        header,
        ...[position, normal, color, finishId].map((v) =>
          Buffer.from(v.buffer),
        ),
      ]);
      const gzip = gzipSync(bytes, { level: 1 });
      raw += bytes.length;
      packed += gzip.length;
      writeFileSync("data/baked/" + key + "-" + level + ".bin", gzip);
      // Size-only estimate, per-axis min and range for 16-bit local coordinates.
      const min = [Infinity, Infinity, Infinity],
        max = min.map(() => -Infinity);
      position.forEach((v, k) => {
        const a = k % 3;
        min[a] = Math.min(min[a], v);
        max[a] = Math.max(max[a], v);
      });
      const pos = Uint16Array.from(position, (v, k) =>
        Math.round((65535 * (v - min[k % 3])) / (max[k % 3] - min[k % 3] || 1)),
      );
      quantized += gzipSync(
        Buffer.concat([
          header,
          Buffer.from(new Float32Array([...min, ...max]).buffer),
          Buffer.from(pos.buffer),
          Buffer.from(
            Int8Array.from(normal, (v) => Math.round(v * 127)).buffer,
          ),
          Buffer.from(Uint8Array.from(color, (v) => Math.round(v * 255))),
          Buffer.from(Uint8Array.from(finishId)),
        ]),
        { level: 1 },
      ).length;
    }
  console.log({ source, packed, quantized, raw });
} finally {
  await server.close();
}
