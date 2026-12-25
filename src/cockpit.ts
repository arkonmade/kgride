import * as T from "three";
export function cockpit(
  camera: T.PerspectiveCamera,
  bars: T.Group,
  height: (x: number, z: number) => number,
) {
  let pitch = 0,
    look = 0,
    tilt = 0,
    dx = 0,
    dy = 0;
  const screen = document.querySelector("canvas")!;
  let drag: { x: number; y: number } | undefined;
  screen.addEventListener("pointerdown", (e) => {
    if (document.body.dataset.mode !== "riding") return;
    drag = { x: e.clientX, y: e.clientY };
    screen.setPointerCapture(e.pointerId);
  });
  screen.addEventListener("pointermove", (e) => {
    if (!drag) return;
    dx = T.MathUtils.clamp((drag.x - e.clientX) * 0.006, -1.55, 1.55);
    dy = T.MathUtils.clamp((drag.y - e.clientY) * 0.004, -0.5, 0.6);
  });
  screen.addEventListener("lostpointercapture", () => {
    drag = undefined;
    dx = dy = 0;
  });
  const mount = new T.Group();
  mount.position.set(0, -0.34, -0.575);
  mount.rotation.x = -0.64;
  bars.add(mount);
  function part(w: number, h: number, d: number, y: number, color: number) {
    const part = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color }),
    );
    part.position.y = y;
    mount.add(part);
  }
  part(0.082, 0.028, 0.1, 0, 0x22282a);
  part(0.067, 0.005, 0.075, 0.016, 0x9fbcac);
  for (const side of [-1, 1]) {
    const grip = new T.Mesh(
      new T.CylinderGeometry(0.024, 0.024, 0.014, 14),
      new T.MeshStandardMaterial({ color: 0x83969b, metalness: 0.6 }),
    );
    grip.rotation.z = Math.PI / 2;
    grip.position.set(side * 0.24, -0.322, -0.545);
    bars.add(grip);
  }

  return {
    reset() {
      pitch = look = tilt = dx = dy = 0;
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
      look = T.MathUtils.damp(look, dx, 10, dt);
      tilt = T.MathUtils.damp(tilt, dy, 10, dt);
      camera.rotation.set(pitch - 0.075 + tilt, yaw + look, lean);
      bars.rotation.set(
        -tilt,
        -look + steering * 0.085,
        Math.sin(distance * 2.1) * 0.002 * Math.min(speed, 3),
        "XYZ",
      );
    },
  };
}
