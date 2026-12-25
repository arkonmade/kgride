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
    const { buildings, roads, relief } = await res.json();
    const [x, z] = key.split("_").map((n: string) => Number(n) * 250);
    const local = grid.slice();
    refine(local, x, z, relief);
    const height = sampler(local);
    const batch = block(buildings, level > 0, height);
    if (level > 0) markings(batch, roads, x, z, height);
    const g = batch.mesh().geometry;
    const [position, normal, color] = ["position", "normal", "color"].map(
      (k) => g.attributes[k].array,
    );
    const bitmap = paint(roads, x, z, size);
    self.postMessage(
      { key, level, relief, buildings, roads, position, normal, color, bitmap },
      { transfer: [position.buffer, normal.buffer, color.buffer, bitmap] },
    );
  } catch {
    self.postMessage({ key, error: true });
  }
};
