import * as T from "three";
export function cockpit(
  camera: T.PerspectiveCamera,
  bars: T.Group,
  height: (x: number, z: number) => number,
) {
  let pitch = 0;
  return {
    reset() {
      pitch = 0;
    },
    update(
      dt: number,
      x: number,
      z: number,
      yaw: number,
      steering: number,
      speed: number,
      distance: number,
      lean: number,
      grade: number,
    ) {
      bars.rotation.y = steering * 0.085;
      const bob = 0.014 * Math.min(speed / 4, 1) * Math.sin(distance * 2.1);
      pitch = T.MathUtils.damp(pitch, Math.atan(grade), 7, dt);
      camera.position.set(x, height(x, z) + 1.8 + bob, z);
      camera.rotation.set(pitch - 0.075, yaw, lean);
    },
  };
}
