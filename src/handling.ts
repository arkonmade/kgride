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
  const count = Math.max(1, Math.ceil(dt * 120 - 1e-8));
  dt /= count;
  let grade = 0;
  const brake = held("ArrowDown", "KeyS");
  const drive = brake ? 0 : held("ArrowUp", "KeyW");
  const steer = held("ArrowLeft", "KeyA") - held("ArrowRight", "KeyD");
  for (let frame = 0; frame < count; frame++) {
    steering = T.MathUtils.damp(steering, steer, steer ? d.response : 28, dt);
    // Retain pivot authority against walls. Ease into a wider arc at speed.
    const rate = d.pivot + (d.turn - d.pivot) * Math.min(1, speed / 3);
    // Help short turns when braking, fade assistance before cruising speed.
    const assist = Math.max(0, 1 - speed / 7);
    const turn =
      (steering * rate * (1 + assist * (d.tight + (brake ? 0.08 : 0)))) /
      Math.sqrt(1 + (speed / d.corner) ** 2);
    yaw += turn * dt;
    lean = T.MathUtils.damp(
      lean,
      (d.id === "cycle" ? 0.33 : 0.76) * Math.atan((turn * speed) / 9.81),
      7,
      dt,
    );
    const dx = -Math.sin(yaw),
      dz = -Math.cos(yaw);
    grade =
      (height(x + dx * 3, z + dz * 3) - height(x - dx * 3, z - dz * 3)) / 6;
    const stopping = brake * d.brake * (0.7 + 0.3 * Math.min(1, speed / 7));
    speed = T.MathUtils.clamp(
      speed +
        dt *
          (drive *
            (d.id === "cycle"
              ? d.drive + 1.1 / (1 + speed * 0.25)
              : d.drive *
                (1 - speed * 0.012) *
                (1 - 0.13 * Math.max(0, 1 - speed / 5))) -
            stopping -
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
  }
  return { x, z, yaw, speed, distance, steering, lean, grade };
}
