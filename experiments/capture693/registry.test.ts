import * as T from "three";
import { ReplacementRegistry, type Survey } from "./registry";
import type { Building } from "../../src/architecture";
import { city } from "../../src/city";
export async function verify() {
  const b: Building = [
    [
      [0, 0],
      [2, 0],
      [2, 2],
      [0, 2],
    ],
    2,
    0,
    "test",
    { osm: "fixture" },
  ];
  const rows: Building[] = [
    b,
    [
      [
        [10, 10],
        [20, 10],
        [20, 20],
      ],
      2,
      0,
      "test",
    ],
  ];
  const spec: Survey = {
    buildingId: "fixture",
    position: [1, 100, 1],
    latitude: city.origin[1] - 1 / city.scale[1],
    longitude: city.origin[0] + 1 / city.scale[0],
    rotationY: 0,
    scale: 1,
    bounds: [
      [0, 100, 0],
      [2, 102, 2],
    ],
    license: "unit fixture",
    source: "test only",
    confidence: "checked",
    contacts: [
      [-1, 0, -1],
      [1, 0, 1],
      [1, 0, -1],
    ],
    lod: [
      { path: "near.glb", maxDistance: 30 },
      { path: "far.glb", maxDistance: 100 },
    ],
  };
  const r = new ReplacementRegistry();
  r.register(spec);
  const asset = new T.Mesh(new T.BoxGeometry(2, 2, 2));
  asset.position.y = 1;
  for (const [dist, y, fail, want] of [
    [10, 100, false, "near.glb"],
    [60, 100, false, "far.glb"],
    [130, 100, false, ""],
    [3, 102, false, ""],
    [2, 100, true, ""],
  ] as const) {
    let path = "";
    const result = await r.prepare(
      rows,
      dist,
      () => y,
      async (p) => {
        if (fail) throw Error("test");
        path = p;
        return asset;
      },
    );
    if (
      result.collisions !== rows ||
      path !== want ||
      result.visuals.includes(b) === !!want ||
      result.assets.children.length !== Number(!!want) ||
      !result.visuals.includes(rows[1])
    )
      throw Error("registry");
  }
  let rejected = 0;
  for (const t of [spec, { ...spec, buildingId: "offset", latitude: 0 }])
    try {
      r.register(t);
    } catch {
      rejected++;
    }
  if (rejected !== 2) throw Error("bad registrations");
  asset.geometry.dispose();
  (asset.material as T.Material).dispose();
  return "7 registry cases passed";
}
