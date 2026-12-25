import * as T from "three";
// Render the DEM-derived angular profiles behind the existing 720 m camera.
// A uniform scale around the camera preserves elevation angles and parallax.
export async function skyline(scene: T.Scene, camera: T.Camera) {
  const response = await fetch("/world/skyline.json");
  if (!response.ok) throw Error("Skyline unavailable");
  const rings: [number, number][][] = await response.json();
  const vertices: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  rings.forEach((ring, level) => {
    const tint = new T.Color([0x99afb7, 0x77979a, 0x668781][level]);
    const haze = new T.Color(0xd2d5bd);
    const start = vertices.length / 3;
    ring.forEach(([y, d], k) => {
      const a = (2 * Math.PI * k) / ring.length,
        x = Math.sin(a) * d,
        z = Math.cos(a) * d;
      const slope = T.MathUtils.clamp(
        (y - ring[(k + ring.length - 2) % ring.length][0]) / 90,
        -0.1,
        0.1,
      );
      const color = tint.clone().multiplyScalar(1 + slope);
      vertices.push(x, y, z, x, 1050, z);
      colors.push(...color.toArray(), ...haze.toArray());
      const i = start + 2 * k,
        j = start + 2 * ((k + 1) % ring.length);
      indices.push(i, i + 1, j, j, i + 1, j + 1);
    });
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  const mesh = new T.Mesh(
    g,
    new T.MeshBasicMaterial({
      side: T.DoubleSide,
      vertexColors: true,
      depthWrite: false,
      depthTest: false,
      fog: false,
    }),
  );
  mesh.scale.setScalar(0.06);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;
  mesh.onBeforeRender = () => {
    mesh.position.copy(camera.position).multiplyScalar(0.94);
    mesh.updateMatrixWorld();
  };
  scene.add(mesh);
}
