import assert from "node:assert/strict";
import { createServer } from "vite";
import { advance } from "../src/handling.ts";
import { vehicles } from "../src/vehicles.ts";
import { segmentDistance2 } from "../src/solids.ts";
import { alternateStart } from "../src/landing.ts";
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { touches } = await server.ssrLoadModule("/src/activity/traffic.ts");
  for (const vehicle of Object.values(vehicles))
    for (const hz of [30, 60]) {
      const initial = {
        x: 0,
        z: 0,
        speed: 8,
        yaw: 0,
        steering: 0,
        lean: 0,
        distance: 0,
      };
      const wall = (x, z) => segmentDistance2(x, z, -5, -4, 5, -4) < 0.09;
      const flat = () => 0;
      let p = advance(
        { ...initial, speed: vehicle.max },
        vehicle,
        0.55,
        () => 0,
        flat,
        wall,
      );
      assert.equal(p.speed, 0);
      if (vehicle.id === "car") {
        assert(p.z > -2.15 && p.z < -1.85);
        p = advance(
          p,
          vehicle,
          0.7,
          (k) => Number(k === "ArrowUp" || k === "ArrowDown"),
          flat,
          wall,
        );
        assert(p.z > -0.76 && p.speed === 0);
      } else assert(p.z > -3.71 && p.z < -3.15);
      const pivotTime = vehicle.id === "car" ? 1.94 : 0.94;
      for (let j = 0; j < (pivotTime + 1.06) * hz; j++)
        p = advance(
          p,
          vehicle,
          1 / hz,
          (k) =>
            Number(
              (k === "ArrowLeft" && j < pivotTime * hz) ||
                (k === "ArrowUp" && j >= pivotTime * hz),
            ),
          flat,
          wall,
        );
      assert(p.speed > 0 && p.z > -3.15);
      for (const speed of [0, 3]) {
        const car = { x: 0, z: -18, e: { dx: 0, dz: -1 }, kind: speed ? 3 : 0 };
        p = initial;
        let passed = false;
        for (let i = 0; i < hz * 10; i++) {
          const goal = passed ? 0 : 2.65;
          const yaw = Math.max(-0.34, Math.min(0.34, (p.x - goal) * 0.3));
          const delta = yaw - p.yaw;
          p = advance(
            p,
            vehicle,
            1 / hz,
            (k) =>
              Number(
                (k === "ArrowUp" && p.speed < 8) ||
                  (k === "ArrowLeft" && delta > 0.02) ||
                  (k === "ArrowRight" && delta < -0.02),
              ),
            flat,
            (x) => Math.abs(x) > 3.5,
          );
          car.z -= speed / hz;
          assert(!touches(car, p, vehicle.id === "car" ? 1 : 0.27));
          if (p.z < car.z - 6) passed = true;
        }
        assert(passed && Math.abs(p.x) < 0.4 && p.speed > 7);
      }
      console.log(
        vehicle.id,
        hz,
        "wall stop, pivot escape, parked car avoidance, bus pass and lane return passed",
      );
    }
  for (const reason of [
    "Street loading",
    "Map edge",
    "Restricted road",
    "Landmark",
  ])
    assert.equal(
      alternateStart(0, 0, 0, 6, (x) => (x === 0 ? reason : undefined)),
      undefined,
    );
  assert.deepEqual(
    alternateStart(0, 0, 0, 6, (x) =>
      Math.abs(x) < 0.6 ? "Building" : undefined,
    ),
    [0.75, 0],
  );
} finally {
  await server.close();
}
