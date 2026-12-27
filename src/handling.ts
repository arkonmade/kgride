import * as T from "three";
import type { Vehicle } from "./vehicles";
type Ride = {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  distance: number;
  steering: number;
  lean: number;
};
export function advance(
  ride: Ride,
  d: Vehicle,
  dt: number,
  held: (a: string, b: string) => number,
  height: (x: number, z: number) => number,
  blocked: (x: number, z: number) => boolean,
) {
  let { x, z, yaw, speed, distance, steering, lean } = ride;
  const steer = held("ArrowLeft", "KeyA") - held("ArrowRight", "KeyD");
  steering = T.MathUtils.damp(
    steering,
    steer,
    steer ? d.response : d.response + 5,
    dt,
  );
  const turn =
    steering *
    (d.id === "cycle"
      ? Math.min(0.78 + 0.18 * speed, 1.7, d.grip / Math.max(1, speed))
      : Math.min(0.36 + speed * 0.32, 1.22, d.grip / Math.max(1, speed)));
  yaw += turn * dt;
  lean = T.MathUtils.damp(
    lean,
    (d.id === "cycle" ? 0.33 : 0.76) * Math.atan((turn * speed) / 9.81),
    7,
    dt,
  );
  const dx = -Math.sin(yaw),
    dz = -Math.cos(yaw);
  const grade =
    (height(x + dx * 3, z + dz * 3) - height(x - dx * 3, z - dz * 3)) / 6;
  const drive = held("ArrowUp", "KeyW"),
    brake = held("ArrowDown", "KeyS");
  speed = T.MathUtils.clamp(
    speed +
      dt *
        (drive *
          (d.id === "cycle"
            ? d.drive + 1.1 / (1 + speed * 0.25)
            : d.drive * (1 - speed * 0.012)) -
          brake * d.brake -
          0.36 -
          d.drag * speed ** 2 -
          (drive || speed > 0 ? 9.81 * grade : 0)),
    0,
    d.max,
  );

  // Probe at most 20 cm apart, including on slow frames.
  const n = Math.max(1, Math.ceil((speed * dt) / 0.2)),
    step = (speed * dt) / n;
  for (let i = 0; step && i < n; i++) {
    const nx = x + dx * step,
      nz = z + dz * step;
    if (
      blocked(nx, nz) ||
      (d.probe && blocked(nx + dx * d.probe, nz + dz * d.probe))
    ) {
      speed = 0;
      break;
    }
    x = nx;
    z = nz;
    distance += step;
  }
  return { x, z, yaw, speed, distance, steering, lean, grade };
}
