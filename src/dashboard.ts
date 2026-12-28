import * as T from "three";
export function dashboard(camera: T.Camera) {
  const dash = new T.Group();
  const dark = new T.MeshBasicMaterial({ color: 0x15242b }),
    silver = new T.MeshBasicMaterial({ color: 0x76959c }),
    teal = new T.MeshBasicMaterial({ color: 0x21adb0 });
  function bar(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m = dark,
  ) {
    const obj = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    obj.position.set(x, y, z);
    parent.add(obj);
  }
  bar(dash, 0, -0.46, -0.65, 2, 0.34, 0.39);
  bar(dash, 0, -0.284, -0.48, 2, 0.012, 0.024, teal);
  bar(dash, 0, -0.263, -0.776, 0.37, 0.07, 0.09);
  for (let i = -4; i <= 4; i++)
    bar(
      dash,
      i * 0.03,
      -0.25,
      -0.727,
      0.014,
      0.014,
      0.01,
      i === 0 ? teal : silver,
    );
  const wheel = new T.Group();
  wheel.add(new T.Mesh(new T.TorusGeometry(0.157, 0.019, 10, 48), dark));
  bar(wheel, 0, 0, 0, 0.294, 0.03, 0.018, silver);
  bar(wheel, 0, -0.08, 0, 0.038, 0.14, 0.018, silver);
  bar(wheel, 0, 0, 0.02, 0.117, 0.085, 0.045);
  bar(wheel, 0, 0, 0.045, 0.047, 0.012, 0.005, teal);
  wheel.position.set(0, -0.315, -0.453);
  dash.add(wheel);
  camera.add(dash);
  dash.visible = false;
  return (show: boolean, steering: number, yaw: number, pitch: number) => {
    dash.visible = show;
    const k = Math.min(1, (innerWidth / innerHeight) * 1.38);
    wheel.scale.setScalar(k);
    wheel.position.y = -0.31 * k - 0.09 * (1 - k);
    wheel.rotation.z = steering * 2.3;
    dash.rotation.set(-pitch, -yaw, 0);
  };
}
