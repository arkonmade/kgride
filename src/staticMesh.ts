import { grounds } from "./arenaDistrict";
import { frontage } from "./frontage";
import { markings } from "./markings";
import { block } from "./architecture";
export type TileSource = {
  cover?: import("./roads").Cover[];
  buildings: import("./architecture").Building[];
  roads: import("./roads").Road[];
  relief: number[];
  barriers?: [number, number, number, number, string][];
  gates?: [number, number][];
};

export function compile(
  payload: TileSource,
  x: number,
  z: number,
  level: number,
  height: (x: number, z: number) => number,
) {
  const { buildings, roads, barriers = [], gates = [] } = payload;
  const terrainEnd = performance.now();
  const batch = block(
    buildings,
    level > 0,
    height,
    roads.filter(
      (r: import("./roads").Road) =>
        (r[5] === "KG 2 Avenue" && r[1] >= -208.03 && r[3] <= 195.99) ||
        (r[5] === "KG 17 Avenue" && r[0] > 3170 && r[0] < 3670),
    ),
  );
  const built = performance.now();
  if (level > 0) markings(batch, roads, x, z, height);
  const marked = performance.now();
  const { walls, garden, paths } = level
    ? frontage(batch, roads, buildings, barriers, gates, x, z, height)
    : { walls: [], garden: [], paths: [] };
  if (level) grounds(batch, x, z, roads, height, garden, walls);
  const fronted = performance.now();
  const g = batch.mesh().geometry;
  const [position, normal, color, finishId] = [
    "position",
    "normal",
    "color",
    "finishId",
  ].map((k) => g.attributes[k].array as Float32Array);

  return {
    walls,
    garden,
    paths,
    position,
    normal,
    color,
    finishId,
    build: built - terrainEnd,
    roadsMs: marked - built,
    frontageMs: fronted - marked,
    arrays: performance.now() - fronted,
  };
}
export type StaticMesh = ReturnType<typeof compile>;
export function unpack(raw: ArrayBuffer): StaticMesh {
  const [len, n] = new Uint32Array(raw, 0, 2);
  const meta = JSON.parse(
    new TextDecoder().decode(new Uint8Array(raw, 8, len)),
  );
  let offset = 8 + Math.ceil(len / 4) * 4;
  function take(count: number) {
    const v = new Float32Array(raw, offset, count);
    offset += count * 4;
    return v;
  }
  return {
    ...meta,
    position: take(n * 3),
    normal: take(n * 3),
    color: take(n * 3),
    finishId: take(n),
    build: 0,
    roadsMs: 0,
    frontageMs: 0,
    arrays: 0,
  };
}
