import { source } from "./city";
import { frontage } from "./frontage";
import { markings } from "./markings";
import { block } from "./architecture";
import { paint } from "./roads";
import { sampler, refine } from "./elevation";
let grid: number[];
// Cache immutable source payloads across LOD swaps. Keep at most two full 5 by 5 neighborhoods.
type TileSource = {
  cover?: import("./roads").Cover[];
  buildings: import("./architecture").Building[];
  roads: import("./roads").Road[];
  relief: number[];
  barriers?: [number, number, number, number, string][];
  gates?: [number, number][];
};
const cache = new Map<string, TileSource>();
self.onmessage = async ({ data }) => {
  if (data.grid) {
    grid = data.grid;
    return;
  }
  const { key, level, size } = data;
  try {
    let payload = cache.get(key);
    const hit = !!payload;
    if (!payload) {
      const [i, j] = key.split("_").map(Number);
      const region = source(i, j);
      const res = await fetch(
        (!region || region === "pilot" ? "/world/" : "/city/") + key + ".json",
        {
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!res.ok) throw Error(String(res.status));
      payload = await res.json();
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
    const { buildings, roads, relief, barriers = [], gates = [] } = payload;
    const [x, z] = key.split("_").map((n: string) => Number(n) * 250);
    const started = performance.now();
    const local = grid;
    refine(local, x, z, relief);
    const height = sampler(local);
    const batch = block(
      buildings,
      level > 0,
      height,
      roads.filter(
        (r: import("./roads").Road) =>
          r[5] === "KG 2 Avenue" && r[1] >= -208.03 && r[3] <= 195.99,
      ),
    );
    if (level > 0) markings(batch, roads, x, z, height);
    const { walls, garden, paths } = level
      ? frontage(batch, roads, buildings, barriers, gates, x, z, height)
      : { walls: [], garden: [], paths: [] };
    const g = batch.mesh().geometry;
    const [position, normal, color, finishId] = [
      "position",
      "normal",
      "color",
      "finishId",
    ].map((k) => g.attributes[k].array);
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
        bitmap,
      },
      {
        transfer: [
          position.buffer,
          normal.buffer,
          color.buffer,
          finishId.buffer,
          bitmap,
        ],
      },
    );
  } catch {
    cache.delete(key);
    self.postMessage({ key, error: true });
  }
};
