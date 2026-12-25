import { frontage } from "./frontage";
import { markings } from "./markings";
import { block } from "./architecture";
import { paint } from "./roads";
import { sampler, refine } from "./elevation";
let grid: number[];
self.onmessage = async ({ data }) => {
  if (data.grid) {
    grid = data.grid;
    return;
  }
  const { key, level, size } = data;
  try {
    const res = await fetch("/world/" + key + ".json");
    if (!res.ok) throw Error(String(res.status));
    const {
      buildings,
      roads,
      relief,
      barriers = [],
      gates = [],
    } = await res.json();
    const [x, z] = key.split("_").map((n: string) => Number(n) * 250);
    const local = grid.slice();
    refine(local, x, z, relief);
    const height = sampler(local);
    const batch = block(buildings, level > 0, height);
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
    const bitmap = paint(roads, x, z, size, buildings, paths, walls);
    self.postMessage(
      {
        key,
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
    self.postMessage({ key, error: true });
  }
};
