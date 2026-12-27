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
  const tank = new T.Group();
  bars.add(tank);
  for (const [width, color] of [
    [0.185, 0xf04726],
    [0.065, 0xfff4d5],
  ]) {
    const cover = new T.Mesh(
      new T.SphereGeometry(1, 24, 16),
      new T.MeshStandardMaterial({ color }),
    );
    cover.scale.set(width, 0.15, 0.28);
    cover.position.set(0, width < 0.1 ? -0.483 : -0.49, -0.29);
    tank.add(cover);
  }
  const mount = new T.Group();
  mount.position.set(0, -0.34, -0.575);
  mount.rotation.x = 0.75;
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

  // Small LCD and cable-operated brake levers, enabled on the review corridor.
  const detail = new T.Group();
  bars.add(detail);
  const display = document.createElement("canvas");
  display.width = 192;
  display.height = 192;
  const ctx = display.getContext("2d")!;
  const face = new T.CanvasTexture(display);
  face.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(
    new T.PlaneGeometry(0.065, 0.074),
    new T.MeshBasicMaterial({ map: face }),
  );
  lcd.rotation.x = -Math.PI / 2;
  lcd.position.y = 0.019;
  mount.add(lcd);
  let lastSpeed = -1;
  for (const s of [-1, 1]) {
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(s * 0.205, -0.323, -0.572),
      new T.Vector3(s * 0.238, -0.327, -0.622),
      new T.Vector3(s * 0.334, -0.342, -0.602),
      new T.Vector3(s * 0.352, -0.339, -0.592),
    ]);
    detail.add(
      new T.Mesh(
        new T.TubeGeometry(curve, 14, 0.006, 8),
        new T.MeshStandardMaterial({ color: 0x434a50, metalness: 0.36 }),
      ),
    );
    const grip = new T.InstancedMesh(
      new T.TorusGeometry(0.022, 0.0016, 5, 20),
      new T.MeshStandardMaterial({ color: 0x353638 }),
      14,
    );
    for (let i = 0; i < 14; i++)
      grip.setMatrixAt(
        i,
        new T.Matrix4()
          .makeRotationY(s * 1.31)
          .setPosition(
            s * (0.248 + 0.0067 * i),
            -0.322 + 0.00047 * i,
            -0.545 + 0.00168 * i,
          ),
      );
    detail.add(grip);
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
      actualSpeed = speed,
      eye = 1.8,
    ) {
      const district =
        eye < 1.62 || (x > 3170 && x < 3670 && z > -455 && z < 155);
      detail.visible = lcd.visible = district;
      const kph = Math.round(actualSpeed * 3.6);
      if (district && kph !== lastSpeed) {
        lastSpeed = kph;
        ctx.fillStyle = "#a8b4a1";
        ctx.fillRect(0, 0, 192, 192);
        ctx.textAlign = "center";
        ctx.fillStyle = "#18211f";
        ctx.font = "bold 25px sans-serif";
        ctx.fillText("KG RIDE", 96, 32);
        ctx.fillRect(14, 42, 164, 3);
        ctx.font = "bold 101px monospace";
        ctx.fillText(String(kph).padStart(2, "0"), 96, 134);
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("KM/H", 96, 173);
        face.needsUpdate = true;
      }
      tank.visible = eye < 1.62;

      const bob = 0.005 * Math.min(speed / 4, 1) * Math.sin(distance * 2.1);
      pitch = T.MathUtils.damp(
        pitch,
        T.MathUtils.clamp(Math.atan(grade) * 0.84, -0.19, 0.19),
        8,
        dt,
      );
      camera.position.set(x, height(x, z) + eye + bob, z);
      look = T.MathUtils.damp(look, dx, 10, dt);
      tilt = T.MathUtils.damp(tilt, dy, 10, dt);
      camera.rotation.set(
        pitch - 0.092 + tilt,
        yaw + look,
        T.MathUtils.clamp(lean * 0.14, -0.055, 0.055),
      );
      bars.rotation.set(
        -tilt,
        -look + steering * 0.085,
        Math.sin(distance * 2.1) * 0.002 * Math.min(speed, 3),
        "XYZ",
      );
    },
  };
}
