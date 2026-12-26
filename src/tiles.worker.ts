import { source } from "./city";
import {
  compile,
  unpack,
  type StaticMesh,
  type TileSource,
} from "./staticMesh";
import { paint } from "./roads";
import { sampler, refine } from "./elevation";
import { compact, type RuntimeMesh } from "./compact";
let grid: number[];
// Cache immutable source payloads across LOD swaps. Keep at most two full 5 by 5 neighborhoods.
const cache = new Map<string, TileSource>();
// Only immutable arrays stay here. Transfer copies to avoid detaching the cached variant.
const meshes = new Map<string, { mesh: RuntimeMesh; bytes: number }>();
let retained = 0;
const active = new Map<string, AbortController>();
const refined = new Set<string>();
function remember(id: string, mesh: RuntimeMesh, budget: number) {
  const bytes =
    mesh.position.byteLength * 3 +
    mesh.finishId.byteLength +
    (mesh.index?.byteLength ?? 0) +
    128 * (mesh.walls.length + mesh.paths.length + mesh.garden.length);
  if (bytes > budget) return;
  while (meshes.size && (retained + bytes > budget || meshes.size >= 64)) {
    const oldest = meshes.keys().next().value!;
    retained -= meshes.get(oldest)!.bytes;
    meshes.delete(oldest);
  }
  meshes.set(id, { mesh, bytes });
  retained += bytes;
}
self.onmessage = async ({ data }) => {
  if (data.grid) {
    grid = data.grid;
    return;
  }
  const { key, level, size } = data;
  if (data.cancel) {
    active.get(key)?.abort();
    return;
  }
  const job = new AbortController();
  active.set(key, job);
  try {
    const received = performance.timeOrigin + performance.now();
    let decode = 0,
      network = 0;
    let payload = cache.get(key);
    const hit = !!payload;
    if (!payload) {
      const [i, j] = key.split("_").map(Number);
      const region = source(i, j);
      const res = await fetch(
        (!region || region === "pilot" ? "/world/" : "/city/") + key + ".json",
        {
          signal: AbortSignal.any([job.signal, AbortSignal.timeout(10000)]),
        },
      );
      if (!res.ok) throw Error(String(res.status));
      const raw = await res.text();
      const dt = performance.now();
      network = performance.timeOrigin + dt - received;
      payload = JSON.parse(raw);
      decode = performance.now() - dt;
    }
    if (
      !payload ||
      !Array.isArray(payload.buildings) ||
      !Array.isArray(payload.roads) ||
      payload.relief?.length !== 121
    )
      throw Error("Invalid world tile");
    cache.delete(key);
    cache.set(key, payload);
    if (cache.size > 50) cache.delete(cache.keys().next().value!);
    const { buildings, roads, relief } = payload;
    const [x, z] = key.split("_").map((n: string) => Number(n) * 250);
    const started = performance.now();
    const local = grid;
    refine(local, x, z, relief);
    const height = sampler(local);
    refined.add(key);
    // Samples beyond a tile edge can change as adjacent DEM interiors arrive.
    let mask = 0;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        mask =
          mask * 2 + Number(refined.has(x / 250 + i + "_" + (z / 250 + j)));
    const id = key + "/" + Number(level > 0) + "/" + mask;
    const cached = meshes.get(id);
    if (cached) {
      meshes.delete(id);
      meshes.set(id, cached);
    }
    job.signal.throwIfAborted();

    let mesh: StaticMesh | undefined;
    let packedBytes = 0;
    const terrainEnd = performance.now();
    if (import.meta.env.DEV && data.baked && x >= 2250) {
      const response = await fetch(
        "/data/baked/" + key + "-" + Number(level > 0) + ".bin",
      );
      if (response.ok && response.body) {
        packedBytes = Number(response.headers.get("content-length"));
        mesh = unpack(
          await new Response(
            response.body.pipeThrough(new DecompressionStream("gzip")),
          ).arrayBuffer(),
        );
      }
    }
    const generated: RuntimeMesh =
      cached?.mesh ?? compact(mesh ?? compile(payload, x, z, level, height));
    if (!mesh && !cached && !data.baked) remember(id, generated, data.budget);
    const copy = meshes.has(id);
    const {
      walls,
      garden,
      paths,
      position,
      normal,
      color,
      finishId,
      index,
      build,
      roadsMs,
      frontageMs,
      arrays,
    } = copy
      ? {
          ...generated,
          index: generated.index?.slice(),
          position: generated.position.slice(),
          normal: generated.normal.slice(),
          color: generated.color.slice(),
          finishId: generated.finishId.slice(),
        }
      : generated;
    const paintStart = performance.now();
    const bitmap = paint(
      roads,
      x,
      z,
      size,
      buildings,
      paths,
      walls,
      payload.cover,
    );
    self.postMessage(
      {
        key,
        hit,
        sent: performance.timeOrigin + performance.now(),
        stages: {
          queue: received - data.dispatch,
          decode,
          network,
          terrain: terrainEnd - started,
          packedBytes,
          reuse: Number(!!cached),
          retained,
          variants: meshes.size,
          sourceCount: cache.size,
          build: cached ? 0 : build,
          roads: cached ? 0 : roadsMs,
          frontage: cached ? 0 : frontageMs,
          arrays: cached ? 0 : arrays,
          detail: Number(level > 0),
        },
        workerMs: paintStart - started,
        paintMs: performance.now() - paintStart,
        walls,
        garden,
        level,
        relief,
        buildings,
        roads,
        position,
        normal,
        color,
        finishId,
        index,
        bitmap,
      },
      {
        transfer: [
          ...new Set([
            position.buffer,
            normal.buffer,
            color.buffer,
            finishId.buffer,
            ...(index ? [index.buffer] : []),
            bitmap,
          ]),
        ],
      },
    );
  } catch (error) {
    if(import.meta.env.DEV && !job.signal.aborted) console.warn("Tile preparation",key,error);
    if (job.signal.aborted) self.postMessage({ key, cancelled: true });
    else {
      cache.delete(key);
      self.postMessage({ key, error: true });
    }
  } finally {
    active.delete(key);
  }
};
