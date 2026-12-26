import * as T from "three";
import { city, inside } from "../../src/city";
import type { Building } from "../../src/architecture";
type XYZ = [number, number, number];
export interface Survey {
  buildingId: string;
  latitude: number;
  longitude: number;
  position: XYZ; // x, elevation, z
  rotationY: number;
  scale: number;
  bounds: [XYZ, XYZ]; // accepted world envelope
  source: string;
  license: string;
  confidence: "draft" | "checked";
  lod: { path: string; maxDistance: number }[];
  contacts: XYZ[]; // local base points measured against terrain
}
export class ReplacementRegistry {
  private records = new Map<string, Survey>();
  register(r: Survey) {
    const [x, y, z] = r.position;
    const [lo, hi] = r.bounds;
    if (
      !r.buildingId ||
      this.records.has(r.buildingId) ||
      !r.source.trim() ||
      !r.license.trim() ||
      r.scale <= 0 ||
      ![
        ...lo,
        ...hi,
        x,
        y,
        z,
        r.latitude,
        r.longitude,
        r.rotationY,
        r.scale,
        ...r.contacts.flat(),
      ].every(Number.isFinite) ||
      !inside(x, z) ||
      Math.hypot(
        x - (r.longitude - city.origin[0]) * city.scale[0],
        z - (city.origin[1] - r.latitude) * city.scale[1],
      ) > 0.5 ||
      lo.some((v, i) => v >= hi[i]) ||
      r.contacts.length < 3 ||
      !r.lod.length ||
      r.lod.some(
        (a, i) =>
          !a.path.endsWith(".glb") ||
          !Number.isFinite(a.maxDistance) ||
          a.maxDistance <= (r.lod[i - 1]?.maxDistance ?? 0),
      )
    )
      throw Error("Invalid or duplicate registration");
    this.records.set(r.buildingId, structuredClone(r));
  }
  // Caller supplies the owning tile before batching. Nothing is removed until
  // all checks and loads succeed. Commit the returned layer in one scene update.
  async prepare(
    buildings: Building[],
    distance: number,
    height: (x: number, z: number) => number,
    load: (path: string) => Promise<T.Object3D>,
  ) {
    const visuals: Building[] = [],
      assets = new T.Group();
    for (const b of buildings) {
      const r = this.records.get(b[4]?.osm ?? "");
      const level = r?.lod.find((l) => distance <= l.maxDistance);
      if (!r || r.confidence !== "checked" || !level) {
        visuals.push(b);
        continue;
      }
      try {
        const box = new T.Box3(
          new T.Vector3(...r.bounds[0]),
          new T.Vector3(...r.bounds[1]),
        );
        const footprint = new T.Box3().setFromPoints(
          b[0].map(([x, z]) => new T.Vector3(x, r.position[1], z)),
        );
        const pivot = new T.Group();
        pivot.position.set(...r.position);
        pivot.rotation.y = r.rotationY;
        pivot.scale.setScalar(r.scale);
        pivot.updateMatrixWorld();
        const contacts = r.contacts.map((p) =>
          new T.Vector3(...p).applyMatrix4(pivot.matrixWorld),
        );
        if (
          contacts.some(
            (p) =>
              !box.containsPoint(p) ||
              !(Math.abs(p.y - height(p.x, p.z)) <= 0.15),
          )
        )
          throw Error("Ground mismatch");
        pivot.add((await load(level.path)).clone());
        const actual = new T.Box3().setFromObject(pivot, true);
        if (
          actual.isEmpty() ||
          !box.containsBox(actual) ||
          !actual.intersectsBox(footprint) ||
          contacts.some((p) => actual.distanceToPoint(p) > 0.15)
        )
          throw Error("Envelope mismatch");
        assets.add(pivot);
      } catch {
        visuals.push(b);
      }
    }
    return { visuals, assets, collisions: buildings };
  }
}
